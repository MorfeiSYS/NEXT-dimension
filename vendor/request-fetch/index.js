"use strict";

function appendQuery(uri, qs) {
    if (!qs) return uri;
    const url = new URL(uri);
    for (const [key, value] of Object.entries(qs)) {
        if (value === undefined || value === null) continue;
        if (Array.isArray(value)) {
            for (const item of value) url.searchParams.append(key, String(item));
        } else {
            url.searchParams.append(key, String(value));
        }
    }
    return url.toString();
}

function request(params, callback) {
    const uri = params.uri || params.url;
    const method = (params.method || "GET").toUpperCase();
    const headers = Object.assign({}, params.headers || {});
    const controller = new AbortController();
    const timeout = params.timeout || 60000;
    const timer = setTimeout(() => controller.abort(), timeout);

    const init = {
        method,
        headers,
        signal: controller.signal,
    };
    if (params.body != null && method !== "GET" && method !== "HEAD") {
        init.body = params.body;
    }

    fetch(appendQuery(uri, params.qs), init).then(async (res) => {
        clearTimeout(timer);
        const buf = Buffer.from(await res.arrayBuffer());
        const body = params.encoding === null ? buf : buf.toString("utf8");
        callback(null, {
            statusCode: res.status,
            headers: Object.fromEntries(res.headers.entries()),
            body,
        }, body);
    }).catch((err) => {
        clearTimeout(timer);
        const error = err && err.name === "AbortError"
            ? Object.assign(new Error("request timed out"), { code: "ETIMEDOUT" })
            : err;
        callback(error);
    });
}

module.exports = request;