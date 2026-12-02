
import "server-only";

import { NextResponse } from "next/server";

import { authError } from "./auth-request";

import { setAuthCookies } from "./auth-cookies";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

type BackendSessionResponse = {
    success?: boolean;

    data?: {
        token?: string;
        refreshToken?: string;
        accessTokenExpiresAt?: string;

        user?: {
            id?: string;
            mobile?: string;
        };
    };

    error?: {
        code?: string;
        message?: string;
    };
};

const SAFE_ERRORS: Record<string, string> = {
    INVALID_MPIN:
        "Incorrect MPIN. Please try again.",

    MPIN_LOCKED:
        "Too many incorrect attempts. Please try again later.",

    MPIN_NOT_CONFIGURED:
        "MPIN is not configured on this browser.",

    MPIN_MISMATCH:
        "MPIN and confirmation do not match.",

    OTP_CHALLENGE_INVALID:
        "Your OTP verification has expired. Please try again.",

    REFRESH_SESSION_INVALID:
        "Your session has expired. Please sign in again.",

    INVALID_REFRESH_TOKEN:
        "Your session has expired. Please sign in again.",

    VALIDATION_ERROR:
        "Please check your input.",

    FEATURE_DISABLED:
        "This service is currently unavailable.",

    SERVICE_UNAVAILABLE:
        "This service is currently unavailable.",
};

// ========================================
// Handle Backend Session Response
// ========================================

export async function handleSessionResponse(
    response: Response
): Promise<Response> {
    let result: BackendSessionResponse;

    try {
        result = await response.json();

    } catch {
        return authError(
            502,
            "INVALID_BACKEND_RESPONSE",
            "Authentication service returned an invalid response."
        );
    }

    if (!response.ok || result?.success !== true) {
        const backendCode = result?.error?.code;

        const knownCode =
            typeof backendCode === "string" &&
            Object.prototype.hasOwnProperty.call(
                SAFE_ERRORS,
                backendCode
            );

        const code = knownCode
            ? backendCode!
            : "AUTH_REQUEST_FAILED";

        const status =
            response.status >= 400 &&
            response.status <= 599
                ? response.status
                : 502;

        return authError(
            status,
            code,
            SAFE_ERRORS[code] ??
                "Authentication request failed."
        );
    }

    const data = result.data;

    if (
        !data ||
        typeof data.token !== "string" ||
        typeof data.refreshToken !== "string" ||
        typeof data.accessTokenExpiresAt !== "string" ||
        typeof data.user?.id !== "string" ||
        !UUID_PATTERN.test(data.user.id) ||
        typeof data.user.mobile !== "string" ||
        !MOBILE_PATTERN.test(data.user.mobile)
    ) {
        return authError(
            502,
            "INVALID_SESSION_RESPONSE",
            "Authentication service returned an invalid session."
        );
    }

    try {
        await setAuthCookies({
            token: data.token,
            refreshToken: data.refreshToken,
            accessTokenExpiresAt:
                data.accessTokenExpiresAt,
        });

    } catch {
        return authError(
            502,
            "SESSION_CREATION_FAILED",
            "Unable to establish your session."
        );
    }

    // Never return access or refresh tokens
    // in the browser JSON response.

    return NextResponse.json(
        {
            success: true,

            data: {
                authenticated: true,

                user: {
                    id: data.user.id,
                    mobile: data.user.mobile,
                },
            },
        },
        {
            status: 200,

            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
}
