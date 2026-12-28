
import "server-only";

import { NextResponse } from "next/server";
import { getAuthCookies } from "./auth-cookies";
import { getBrowserDeviceId } from "./browser-device";
import { authError } from "./auth-request";

const SECRET_PATTERN = /^[a-f0-9]{64}$/;
const DEVICE_PATTERN = /^web:[a-f0-9]{64}$/;

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

type ProtectedEndpoint =
    | "onboarding/status"
    | "profile/me"
    | "kyc/aadhaar/status"
    | "kyc/digilocker/initiate"
    | `kyc/digilocker/${string}/status`
    | `kyc/digilocker/session/${string}/status`
    | "contests"
    | "contests/mine"
    | "contests/leaderboard/global"
    | `contests/${string}`
    | "wallet/practice"
    | "wallet/practice/transactions";

type ProtectedRequestOptions = {
    method?: "GET" | "POST";
    payload?: Record<string, unknown>;
  searchParams?: URLSearchParams;
};

const SAFE_ERRORS: Record<string, string> = {
    AUTH_REQUIRED: "Authentication is required.",
    SESSION_INVALID: "Your session has expired.",
    USER_NOT_FOUND: "User account was not found.",
    VALIDATION_ERROR: "Please check your input.",
    KYC_REQUEST_FAILED: "Unable to process verification.",
    KYC_NOT_FOUND: "Verification was not found.",
    KYC_CONFLICT: "Unable to start or update verification.",
    RATE_LIMITED: "Too many requests. Please try again later.",
    CONTEST_NOT_FOUND: "Contest was not found.",
    INVALID_PREDICTION: "Please enter a valid prediction.",
    CONTEST_NOT_OPEN: "This contest is not open for entry.",
    ENTRY_DEADLINE_PASSED: "The entry deadline has passed.",
    CONTEST_FULL: "This contest is full.",
    ALREADY_JOINED: "You have already joined this contest.",
    INSUFFICIENT_BALANCE: "Insufficient Practice balance.",
    JOIN_RATE_LIMITED: "Too many join attempts. Please try again shortly.",
    FEATURE_DISABLED: "This service is currently unavailable.",
    SERVICE_UNAVAILABLE: "This service is currently unavailable.",
};

function isAllowedEndpoint(
    endpoint: ProtectedEndpoint
): boolean {
    if (
        endpoint === "onboarding/status" ||
        endpoint === "profile/me" ||
        endpoint === "kyc/aadhaar/status" ||
        endpoint === "kyc/digilocker/initiate"
    ) {
        return true;
    }

    if (
        endpoint === "contests" ||
        endpoint === "contests/mine" ||
        endpoint === "contests/leaderboard/global" ||
        endpoint === "wallet/practice" ||
        endpoint === "wallet/practice/transactions"
    ) {
        return true;
    }

    const kycMatch = endpoint.match(
        /^kyc\/digilocker\/(?:session\/)?([^/]+)\/status$/
    );

    return Boolean(
        (kycMatch && UUID_PATTERN.test(kycMatch[1])) ||
        /^contests\/[a-z0-9][a-z0-9-]{2,79}(?:\/(?:participation|join))?$/i.test(endpoint)
    );
}

export async function backendProtectedRequest(
    endpoint: ProtectedEndpoint,
    options: ProtectedRequestOptions = {}
): Promise<Response> {
    try {
        if (!isAllowedEndpoint(endpoint)) {
            return authError(
                400,
                "VALIDATION_ERROR",
                "Invalid request endpoint."
            );
        }

        const method = options.method ?? "GET";

        const isMutationEndpoint =
            endpoint === "kyc/digilocker/initiate" ||
            /^contests\/[a-z0-9][a-z0-9-]{2,79}\/join$/i.test(endpoint);

        if (
            (isMutationEndpoint && method !== "POST") ||
            (!isMutationEndpoint && method !== "GET")
        ) {
            return authError(
                405,
                "METHOD_NOT_ALLOWED",
                "Request method is not allowed."
            );
        }

        const { accessToken } = await getAuthCookies();

        if (!accessToken) {
            return authError(
                401,
                "AUTH_REQUIRED",
                "Authentication is required."
            );
        }

        const deviceId = await getBrowserDeviceId();

        if (!DEVICE_PATTERN.test(deviceId)) {
            return authError(
                401,
                "SESSION_INVALID",
                "Invalid browser session."
            );
        }

        const baseUrl = process.env.MARKETPE_BACKEND_URL;
        const secret = process.env.WEB_BFF_SECRET;

        if (
            !baseUrl ||
            !secret ||
            !SECRET_PATTERN.test(secret)
        ) {
            throw new Error(
                "Backend configuration unavailable."
            );
        }

        const url = new URL(
            `${baseUrl.replace(/\/+$/, "")}/api/web/v1/${endpoint}`
        );

        if (options.searchParams) {
            url.search = options.searchParams.toString();
        }

        const isLocal =
            url.hostname === "localhost" ||
            url.hostname === "127.0.0.1" ||
            url.hostname === "[::1]";

        if (
            url.username ||
            url.password ||
            (
                url.protocol !== "https:" &&
                !(url.protocol === "http:" && isLocal)
            )
        ) {
            throw new Error(
                "Insecure backend connection."
            );
        }

        const headers: Record<string, string> = {
            Accept: "application/json",
            "X-Web-BFF-Secret": secret,
            "X-Web-Device-ID": deviceId,
            Authorization: `Bearer ${accessToken}`,
        };

        if (method === "POST") {
            headers["Content-Type"] = "application/json";
        }

        const response = await fetch(url, {
            method,
            headers,
            body:
                method === "POST"
                    ? JSON.stringify(options.payload ?? {})
                    : undefined,
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(30000),
        });

        if (response.status === 401) {
            return authError(
                401,
                "SESSION_INVALID",
                "Your session has expired."
            );
        }

        let result;

        try {
            result = await response.json();
        } catch {
            return authError(
                502,
                "INVALID_BACKEND_RESPONSE",
                "Invalid service response."
            );
        }

        if (!response.ok || result?.success !== true) {
            const backendCode = result?.error?.code;

            const code =
                typeof backendCode === "string" &&
                Object.prototype.hasOwnProperty.call(
                    SAFE_ERRORS,
                    backendCode
                )
                    ? backendCode
                    : "REQUEST_FAILED";

            return authError(
                response.status >= 400 &&
                response.status <= 599
                    ? response.status
                    : 502,
                code,
                SAFE_ERRORS[code] ??
                    "Unable to complete your request."
            );
        }

        if (
            !result.data ||
            typeof result.data !== "object" ||
            Array.isArray(result.data)
        ) {
            return authError(
                502,
                "INVALID_BACKEND_RESPONSE",
                "Invalid service response."
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: result.data,
            },
            {
                status: response.status,
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    } catch {
        return authError(
            503,
            "SERVICE_UNAVAILABLE",
            "This service is currently unavailable."
        );
    }
}
