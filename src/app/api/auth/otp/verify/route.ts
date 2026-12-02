import { NextResponse } from "next/server";

import {
    backendAuthPost,
} from "@/lib/server/backend-auth";

import {
    getBrowserDeviceId,
} from "@/lib/server/browser-device";

import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

export async function POST(request: Request) {
    const validationError =
        validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    const body = await request.json().catch(() => null);

    const challengeId = body?.challengeId;
    const otp = body?.otp;

    if (
        typeof challengeId !== "string" ||
        !UUID_PATTERN.test(challengeId)
    ) {
        return authError(
            400,
            "INVALID_CHALLENGE",
            "Invalid OTP challenge."
        );
    }

    if (
        typeof otp !== "string" ||
        !/^\d{6}$/.test(otp)
    ) {
        return authError(
            400,
            "INVALID_OTP",
            "Enter a valid six-digit OTP."
        );
    }

    try {
        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthPost(
            "otp/verify",
            {
                challengeId,
                deviceId,
                otp,
            }
        );

        const result = await response.json();

        return NextResponse.json(result, {
            status: response.status,
            headers: {
                "Cache-Control": "no-store",
            },
        });
    } catch {
        return authError(
            503,
            "AUTH_SERVICE_UNAVAILABLE",
            "Authentication service is unavailable."
        );
    }
}