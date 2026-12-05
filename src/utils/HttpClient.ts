import { LogService } from "matrix-bot-sdk";

const DEFAULT_TIMEOUT_MS = 120_000;

export interface HttpResponse<T = unknown> {
    statusCode: number;
    body: T;
    headers: Record<string, string | string[] | undefined>;
}

export interface HttpRequestOpts {
    method: string;
    url: string;
    qs?: Record<string, unknown>;
    headers?: Record<string, string>;
    /** JSON-serializable request body */
    json?: unknown;
    /** Raw request body */
    body?: Buffer | string;
    contentType?: string;
    responseType?: "json" | "buffer" | "text";
    timeoutMs?: number;
}

export function appendQueryParams(url: string, qs?: Record<string, unknown>): string {
    if (!qs || Object.keys(qs).length === 0) {
        return url;
    }
    const parsed = new URL(url);
    for (const [key, value] of Object.entries(qs)) {
        if (value === undefined || value === null) {
            continue;
        }
        parsed.searchParams.set(key, String(value));
    }
    return parsed.toString();
}

function headersToRecord(headers: Headers): Record<string, string | string[] | undefined> {
    const out: Record<string, string | string[] | undefined> = {};
    headers.forEach((value, key) => {
        out[key] = value;
    });
    return out;
}

async function parseResponseBody(res: Response, responseType: "json" | "buffer" | "text"): Promise<unknown> {
    if (responseType === "buffer") {
        return Buffer.from(await res.arrayBuffer());
    }
    const text = await res.text();
    if (responseType === "text" || !text) {
        return text;
    }
    try {
        return JSON.parse(text);
    } catch (_e) {
        return text;
    }
}

export async function httpRequest<T = unknown>(opts: HttpRequestOpts): Promise<HttpResponse<T>> {
    const url = appendQueryParams(opts.url, opts.qs);
    const headers: Record<string, string> = {...(opts.headers || {})};

    let body: Buffer | string | undefined;
    if (opts.json !== undefined) {
        headers["Content-Type"] = headers["Content-Type"] || "application/json";
        body = JSON.stringify(opts.json);
    } else if (opts.body !== undefined) {
        if (opts.contentType) {
            headers["Content-Type"] = opts.contentType;
        }
        body = opts.body;
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), opts.timeoutMs ?? DEFAULT_TIMEOUT_MS);

    try {
        const res = await fetch(url, {
            method: opts.method,
            headers,
            body: body as BodyInit | undefined,
            signal: controller.signal,
        });

        const responseType = opts.responseType ?? "json";
        let parsedBody = await parseResponseBody(res, responseType);
        if (responseType === "json" && typeof parsedBody === "string" && parsedBody.length > 0) {
            try {
                parsedBody = JSON.parse(parsedBody);
            } catch (_e) {
                // keep string
            }
        }

        return {
            statusCode: res.status,
            body: parsedBody as T,
            headers: headersToRecord(res.headers),
        };
    } finally {
        clearTimeout(timeout);
    }
}

/** Rejects with `{ status, body }` on non-2xx when expect2xx; otherwise returns full response. */
export async function httpRequestExpect2xx<T = unknown>(
    opts: HttpRequestOpts,
    logTag: string,
): Promise<T> {
    const res = await httpRequest<T>(opts);
    if (res.statusCode >= 200 && res.statusCode < 300) {
        return res.body;
    }
    LogService.error(logTag, `Got status code ${res.statusCode} when calling ${opts.url}`);
    LogService.error(logTag, res.body);
    throw {body: res.body, status: res.statusCode};
}

export function mergeSetCookieHeaders(existingCookie: string, setCookieHeaders: string[]): string {
    const jar = new Map<string, string>();
    for (const part of existingCookie.split(";").map(s => s.trim()).filter(Boolean)) {
        const eq = part.indexOf("=");
        if (eq > 0) {
            jar.set(part.substring(0, eq), part.substring(eq + 1));
        }
    }
    for (const header of setCookieHeaders) {
        const segment = header.split(";")[0];
        const eq = segment.indexOf("=");
        if (eq > 0) {
            jar.set(segment.substring(0, eq).trim(), segment.substring(eq + 1).trim());
        }
    }
    return Array.from(jar.entries()).map(([k, v]) => `${k}=${v}`).join("; ");
}

export async function httpRequestExpect200<T = unknown>(
    opts: HttpRequestOpts,
    logTag: string,
): Promise<T> {
    const res = await httpRequest<T>(opts);
    if (res.statusCode === 200) {
        return res.body;
    }
    LogService.error(logTag, `Got status code ${res.statusCode} when calling ${opts.url}`);
    LogService.error(logTag, res.body);
    throw {body: res.body, status: res.statusCode};
}