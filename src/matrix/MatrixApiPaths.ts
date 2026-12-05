const CLIENT_V3 = "/_matrix/client/v3";
const CLIENT_R0 = "/_matrix/client/r0";
const MEDIA_V3 = "/_matrix/media/v3";
const MEDIA_R0 = "/_matrix/media/r0";

export function clientPath(v3Suffix: string, r0Suffix?: string): string {
    return `${CLIENT_V3}${v3Suffix}`;
}

export function clientPathR0(suffix: string): string {
    return `${CLIENT_R0}${suffix}`;
}

export function mediaPath(v3Suffix: string): string {
    return `${MEDIA_V3}${v3Suffix}`;
}

export function mediaPathR0(suffix: string): string {
    return `${MEDIA_R0}${suffix}`;
}

export function toClientV3(endpoint: string): string {
    return endpoint.replace(CLIENT_R0, CLIENT_V3).replace(MEDIA_R0, MEDIA_V3);
}

export function toClientR0(endpoint: string): string {
    return endpoint.replace(CLIENT_V3, CLIENT_R0).replace(MEDIA_V3, MEDIA_R0);
}