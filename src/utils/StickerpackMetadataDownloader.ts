import { httpRequest } from "./HttpClient";

export interface StickerpackMetadata {
    creatorId: string;
    roomId: string;
    roomAlias: string;
}

export class StickerpackMetadataDownloader {
    public static async getMetadata(packUrl: string): Promise<StickerpackMetadata> {
        const res = await httpRequest({
            method: "GET",
            url: packUrl,
            headers: {Accept: "application/json"},
        });
        if (res.statusCode < 200 || res.statusCode >= 300) {
            throw new Error("Failed to download stickerpack metadata");
        }
        const body: any = res.body;
        if (!body || !body["io.t2bot.dimension"]) {
            throw new Error("Failed to locate Dimension metadata");
        }
        return body["io.t2bot.dimension"];
    }
}