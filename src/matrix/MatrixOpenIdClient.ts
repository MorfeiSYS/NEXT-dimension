import { doClientApiCall, doFederatedApiCall } from "./helpers";
import { OpenId } from "../models/OpenId";
import config from "../config";
import { LogService } from "matrix-bot-sdk";
import { httpRequest } from "../utils/HttpClient";

export class MatrixOpenIdClient {

    constructor(private openId: OpenId) {
    }

    public async getUserId(): Promise<string> {
        try {
            return await this.getUserIdViaClientServer();
        } catch (clientErr) {
            LogService.warn("MatrixOpenIdClient", "Client-server OpenID verification failed, trying federation discovery");
            LogService.warn("MatrixOpenIdClient", clientErr);
            return this.getUserIdViaFederation();
        }
    }

    private trimBaseUrl(base: string): string {
        return base.endsWith("/") ? base.substring(0, base.length - 1) : base;
    }

    private async getUserIdViaClientServer(): Promise<string> {
        const bases: string[] = [];
        if (config.homeserver.clientServerUrl) {
            bases.push(this.trimBaseUrl(config.homeserver.clientServerUrl));
        }
        if (config.homeserver.federationUrl) {
            bases.push(this.trimBaseUrl(config.homeserver.federationUrl));
        }

        for (const base of bases) {
            const res = await httpRequest<{sub?: string}>({
                method: "GET",
                url: `${base}/_matrix/federation/v1/openid/userinfo`,
                qs: {access_token: this.openId.access_token},
            });
            if (res.statusCode >= 200 && res.statusCode < 300 && res.body?.sub) {
                return res.body.sub;
            }
        }

        if (this.openId.matrix_user_id && this.openId.matrix_server_name === config.homeserver.name) {
            const response = await doClientApiCall(
                "GET",
                "/_matrix/client/v3/user/" + encodeURIComponent(this.openId.matrix_user_id) + "/openid/userinfo",
                {access_token: this.openId.access_token},
            );
            if (response?.sub) {
                return response.sub;
            }
        }

        throw new Error("Could not verify OpenID token via client-server APIs");
    }

    private async getUserIdViaFederation(): Promise<string> {
        const response = await doFederatedApiCall(
            "GET",
            this.openId.matrix_server_name,
            "/_matrix/federation/v1/openid/userinfo",
            {access_token: this.openId.access_token},
        );
        return response["sub"];
    }
}