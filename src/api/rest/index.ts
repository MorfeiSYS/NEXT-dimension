/**
 * Minimal decorator-based REST layer on top of Express. Replaces `typescript-rest`
 * with the small subset of its API that Dimension uses.
 *
 * Supported: @Path, @GET/@POST/@PUT/@DELETE, @PathParam/@QueryParam/@FormParam/@HeaderParam,
 * undecorated (body) parameters, @Context, @Security, Return.*, and a service authenticator.
 * A new service instance is created for each request.
 */
import "reflect-metadata";
import * as fs from "fs";
import * as path from "path";
import express, { NextFunction, Request, RequestHandler, Response, Router } from "express";

// ---------- types ----------

export class ServiceContext {
    public request: Request;
    public response: Response;
    public next: NextFunction;
}

export interface ServiceAuthenticator {
    getRoles(req: Request): string[];
    getMiddleware(): RequestHandler;
    initialize(router: Router): void;
}

type HttpMethod = "get" | "post" | "put" | "delete";
type ParamKind = "path" | "query" | "form" | "header" | "body";

interface ParamMeta {
    kind: ParamKind;
    name?: string;
}

class MethodMeta {
    public httpMethod?: HttpMethod;
    public path = "";
    public roles: string[] = [];
    public params = new Map<number, ParamMeta>();
}

class ClassMeta {
    public path = "";
    public roles: string[] = [];
    public methods = new Map<string, MethodMeta>();
    public contextProperties: string[] = [];
    constructor(public target: Function) {}
}

const classes = new Map<Function, ClassMeta>();

function classMeta(ctor: Function): ClassMeta {
    let meta = classes.get(ctor);
    if (!meta) classes.set(ctor, meta = new ClassMeta(ctor));
    return meta;
}

function methodMeta(proto: any, key: string | symbol): MethodMeta {
    const cls = classMeta(proto.constructor);
    const name = String(key);
    let meta = cls.methods.get(name);
    if (!meta) cls.methods.set(name, meta = new MethodMeta());
    return meta;
}

// ---------- errors ----------

export class HttpError extends Error {
    constructor(public statusCode: number, message: string) {
        super(message);
        this.name = new.target.name;
    }
}

export class ForbiddenError extends HttpError {
    constructor(message = "Forbidden") {
 super(403, message);
}
}

export class MethodNotAllowedError extends HttpError {
    constructor(message = "Method Not Allowed") {
 super(405, message);
}
}

export class BadRequestError extends HttpError {
    constructor(message = "Bad Request") {
 super(400, message);
}
}

// ---------- return types ----------

export namespace Return {
    export class Redirect {
        constructor(public location: string, public statusCode: number) {}
    }

    export class MovedPermanently extends Redirect {
        constructor(location: string) {
 super(location, 301);
}
    }

    export class MovedTemporarily extends Redirect {
        constructor(location: string) {
 super(location, 302);
}
    }
}

// ---------- decorators ----------

/** Class: base path. Method: sub path. */
export function Path(p: string) {
    return (target: any, key?: string | symbol, _descriptor?: PropertyDescriptor): void => {
        if (key === undefined) classMeta(target).path = p;
        else methodMeta(target, key).path = p;
    };
}

function verb(httpMethod: HttpMethod) {
    return (target: any, key: string | symbol, _descriptor?: PropertyDescriptor): void => {
        methodMeta(target, key).httpMethod = httpMethod;
    };
}

export const GET = verb("get");
export const POST = verb("post");
export const PUT = verb("put");
export const DELETE = verb("delete");

function param(kind: ParamKind, name?: string) {
    return (target: any, key: string | symbol | undefined, index: number): void => {
        methodMeta(target, key).params.set(index, {kind, name});
    };
}

export const PathParam = (name: string) => param("path", name);
export const QueryParam = (name: string) => param("query", name);
export const FormParam = (name: string) => param("form", name);
export const HeaderParam = (name: string) => param("header", name);

/** Property decorator (`@Context private context: ServiceContext`). */
export function Context(target: any, key: string | symbol): void {
    classMeta(target.constructor).contextProperties.push(String(key));
}

/** Class or method: requires authentication and, optionally, any of the given roles. */
export function Security(roles: string | string[] = "*") {
    const list = Array.isArray(roles) ? roles : [roles];
    return (target: any, key?: string | symbol, _descriptor?: PropertyDescriptor): void => {
        const meta = key === undefined ? classMeta(target) : methodMeta(target, key);
        meta.roles = Array.from(new Set([...meta.roles, ...list]));
    };
}

// ---------- server ----------

function convert(value: any, type: Function | undefined): any {
    if (value === undefined) return value;
    switch (type && type.name) {
        case "Number":
            return parseFloat(value);
        case "Boolean":
            return value === "true" || value === true;
        default:
            return value;
    }
}

function joinPath(classPath: string, methodPath: string): string {
    let resolved = classPath.trim();
    if (!resolved.startsWith("/")) resolved = "/" + resolved;
    if (resolved.endsWith("/")) resolved = resolved.slice(0, -1);
    const sub = methodPath.trim();
    if (sub) resolved += sub.startsWith("/") ? sub : "/" + sub;
    return resolved;
}

export class RestServer {
    private readonly paths = new Map<string, Set<string>>();

    constructor(private router: Router, private authenticator?: ServiceAuthenticator) {
        if (authenticator) authenticator.initialize(router);
    }

    /** Requires every module in the directories and registers the services found in them. */
    public loadServices(dirs: string[]): void {
        for (const dir of dirs) {
            const exported = new Set<Function>();
            const files = fs.readdirSync(dir, {withFileTypes: true})
                .filter(f => f.isFile() && /\.(js|ts)$/.test(f.name) && !f.name.endsWith(".d.ts"))
                .map(f => f.name)
                .sort();
            for (const file of files) {
                const mod = require(path.join(dir, file));
                Object.values(mod).filter(v => typeof v === "function").forEach(v => exported.add(v as Function));
            }
            for (const [ctor, meta] of classes) {
                if (exported.has(ctor)) this.buildClass(meta);
            }
        }
        this.buildNotAllowedHandlers();
    }

    /** All registered route paths. */
    public getPaths(): string[] {
        return Array.from(this.paths.keys());
    }

    private buildClass(cls: ClassMeta): void {
        cls.methods.forEach((method, name) => {
            if (!method.httpMethod) return;
            const resolved = joinPath(cls.path, method.path);
            if (!this.paths.has(resolved)) this.paths.set(resolved, new Set());
            this.paths.get(resolved).add(method.httpMethod.toUpperCase());

            const handlers: RequestHandler[] = [
                ...this.securityMiddlewares(cls, method),
                ...this.parserMiddlewares(method),
                this.invoker(cls, method, name),
            ];
            this.router[method.httpMethod](resolved, ...handlers);
        });
    }

    private securityMiddlewares(cls: ClassMeta, method: MethodMeta): RequestHandler[] {
        const all = Array.from(new Set([...method.roles, ...cls.roles])).filter(Boolean);
        if (!this.authenticator || all.length === 0) return [];
        const roles = all.filter(r => r !== "*");
        const result: RequestHandler[] = [this.authenticator.getMiddleware()];
        if (roles.length > 0) {
            const auth = this.authenticator;
            result.push((req, _res, next) => {
                if (auth.getRoles(req).some(r => roles.includes(r))) next();
                else next(new ForbiddenError());
            });
        }
        return result;
    }

    private parserMiddlewares(method: MethodMeta): RequestHandler[] {
        const hasForm = Array.from(method.params.values()).some(p => p.kind === "form");
        return hasForm ? [express.urlencoded({extended: true})] : [];
    }

    private invoker(cls: ClassMeta, method: MethodMeta, name: string): RequestHandler {
        const proto = cls.target.prototype;
        const types: Function[] = Reflect.getMetadata("design:paramtypes", proto, name) || [];
        const count = Math.max(types.length, ...Array.from(method.params.keys()).map(i => i + 1), 0);
        const params: ParamMeta[] = [];
        for (let i = 0; i < count; i++) params.push(method.params.get(i) || {kind: "body"});

        return async (req, res, next) => {
            try {
                const context = new ServiceContext();
                context.request = req;
                context.response = res;
                context.next = next;

                const service = new (cls.target as any)();
                cls.contextProperties.forEach(p => service[p] = context);

                const args = params.map((p, i) => {
                    switch (p.kind) {
                        case "path": return convert(req.params[p.name], types[i]);
                        case "query": return convert(req.query[p.name], types[i]);
                        case "header": return convert(req.header(p.name), types[i]);
                        case "form": return convert(req.body ? req.body[p.name] : undefined, types[i]);
                        default: return req.body;
                    }
                });

                const result = await proto[name].apply(service, args);
                this.send(res, result);
            } catch (e) {
                next(e);
            }
        };
    }

    private send(res: Response, value: any): void {
        if (res.headersSent) return;
        if (value === undefined) {
            res.sendStatus(204);
        } else if (value instanceof Return.Redirect) {
            res.redirect(value.statusCode, value.location);
        } else if (typeof value === "number" || typeof value === "boolean") {
            res.send(value.toString());
        } else if (typeof value === "string" || value === null) {
            res.send(value);
        } else {
            res.json(value);
        }
    }

    private buildNotAllowedHandlers(): void {
        this.paths.forEach((methods, routePath) => {
            const allowed = Array.from(methods).join(", ");
            this.router.all(routePath, (req, res, next) => {
                if (res.headersSent || methods.has(req.method)) return next();
                res.set("Allow", allowed);
                next(new MethodNotAllowedError());
            });
        });
    }
}
