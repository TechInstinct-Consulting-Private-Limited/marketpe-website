
import "server-only";

const SECRET_PATTERN = /^[a-f0-9]{64}$/;

const DEVICE_PATTERN = /^web:[a-f0-9]{64}$/;

type AuthEndpoint =
    | "mobile/continue"
    | "otp/send"
    | "otp/verify"
    | "mpin/setup"
    | "mpin/unlock"
    | "session/refresh"
    | "session/me"
    | "session/logout";

type AuthRequestOptions = {
    deviceId?: string;
    accessToken?: string;
};

async function backendAuthRequest(
    endpoint: AuthEndpoint,
    method: "GET" | "POST",
    payload?: Record<string, unknown>,
    options: AuthRequestOptions = {}
): Promise<Response> {
    const baseUrl =
        process.env.MARKETPE_BACKEND_URL;

    const secret =
        process.env.WEB_BFF_SECRET;

    if (
        !baseUrl ||
        !secret ||
        !SECRET_PATTERN.test(secret)
    ) {
        throw new Error(
            "Backend authentication configuration is unavailable."
        );
    }

    const url = new URL(
        `${baseUrl.replace(/\/+$/, "")}/api/web/v1/auth/${endpoint}`
    );

    const isLocal =
        url.hostname === "localhost" ||
        url.hostname === "127.0.0.1" ||
        url.hostname === "[::1]";

    if (
        url.protocol !== "https:" &&
        !(url.protocol === "http:" && isLocal)
    ) {
        throw new Error(
            "Insecure backend connection."
        );
    }

    const headers: Record<string, string> = {
        Accept: "application/json",
        "X-Web-BFF-Secret": secret,
    };

    if (method === "POST") {
        headers["Content-Type"] =
            "application/json";
    }

    // Server-generated browser identity.

    if (options.deviceId !== undefined) {
        if (!DEVICE_PATTERN.test(options.deviceId)) {
            throw new Error(
                "Invalid browser device."
            );
        }

        headers["X-Web-Device-ID"] =
            options.deviceId;
    }

    // Server-side access token.

    if (options.accessToken !== undefined) {
        headers.Authorization =
            `Bearer ${options.accessToken}`;
    }

    return fetch(url, {
        method,

        headers,

        body:
            method === "POST"
                ? JSON.stringify(payload ?? {})
                : undefined,

        cache: "no-store",

        redirect: "error",

        signal: AbortSignal.timeout(30000),
    });
}

// ========================================
// POST Authentication Requests
// ========================================

export function backendAuthPost(
    endpoint: AuthEndpoint,
    payload: Record<string, unknown>,
    options: AuthRequestOptions = {}
): Promise<Response> {
    return backendAuthRequest(
        endpoint,
        "POST",
        payload,
        options
    );
}

// ========================================
// GET Authentication Requests
// ========================================

export function backendAuthGet(
    endpoint: AuthEndpoint,
    options: AuthRequestOptions = {}
): Promise<Response> {
    return backendAuthRequest(
        endpoint,
        "GET",
        undefined,
        options
    );
}
