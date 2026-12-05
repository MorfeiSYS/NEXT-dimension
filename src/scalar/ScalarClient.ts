import { OpenId } from "../models/OpenId";
import { ScalarAccountResponse, ScalarLogoutResponse, ScalarRegisterResponse } from "../models/ScalarResponses";
import { LogService } from "matrix-bot-sdk";
import Upstream from "../db/models/Upstream";
import { SCALAR_API_VERSION } from "../utils/common-constants";
import { ITermsResponse } from "../api/controllers/TermsController";
import { httpRequest } from "../utils/HttpClient";

const REGISTER_ROUTE = "/register";
const ACCOUNT_INFO_ROUTE = "/account";
const LOGOUT_ROUTE = "/logout";
const TERMS_ROUTE = "/terms";

export class ScalarClient {
    public static readonly KIND_LEGACY = "legacy";
    public static readonly KIND_MATRIX_V1 = "matrix_v1";

    constructor(private upstream: Upstream, private kind = ScalarClient.KIND_LEGACY) {
    }

    private makeRequestArguments(path: string, token: string): { scalarUrl: string, headers: any, queryString: any } {
        if (this.kind === ScalarClient.KIND_LEGACY) {
            const addlQuery = {};
            if (token) addlQuery['scalar_token'] = token;
            return {
                scalarUrl: this.upstream.scalarUrl + path,
                headers: {},
                queryString: {
                    v: SCALAR_API_VERSION,
                    ...addlQuery,
                },
            };
        } else {
            const parsed = new URL(this.upstream.scalarUrl);
            if (path === ACCOUNT_INFO_ROUTE || path === TERMS_ROUTE) {
                parsed.pathname = `/_matrix/integrations/v1${path}`;
            } else {
                parsed.pathname = `/_matrix/integrations/v1${ACCOUNT_INFO_ROUTE}${path}`;
            }

            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            return {
                scalarUrl: parsed.toString(),
                headers: headers,
                queryString: {
                    v: SCALAR_API_VERSION,
                },
            };
        }
    }

    private async scalarCall<T>(method: string, path: string, token: string | null, body?: unknown): Promise<T> {
        const {scalarUrl, headers, queryString} = this.makeRequestArguments(path, token);
        LogService.info("ScalarClient", "Doing upstream scalar request: " + method + " " + scalarUrl);
        const res = await httpRequest<T>({
            method,
            url: scalarUrl,
            qs: queryString,
            headers,
            json: body,
        });
        if (res.statusCode !== 200) {
            LogService.error("ScalarClient", "Got status code " + res.statusCode + " for " + scalarUrl);
            LogService.error("ScalarClient", res.body);
            throw res;
        }
        return res.body;
    }

    public register(openId: OpenId): Promise<ScalarRegisterResponse> {
        return this.scalarCall("POST", REGISTER_ROUTE, null, openId);
    }

    public getAccount(token: string): Promise<ScalarAccountResponse> {
        return this.scalarCall("GET", ACCOUNT_INFO_ROUTE, token);
    }

    public logout(token: string): Promise<ScalarLogoutResponse> {
        return this.scalarCall("POST", LOGOUT_ROUTE, token);
    }

    public getAvailableTerms(): Promise<ITermsResponse> {
        return this.scalarCall("GET", TERMS_ROUTE, null);
    }

    public signTermsUrls(token: string, urls: string[]): Promise<any> {
        return this.scalarCall("POST", TERMS_ROUTE, token, {user_accepts: urls});
    }
}