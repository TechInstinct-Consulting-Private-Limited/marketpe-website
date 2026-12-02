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

export async function POST(request: Request) {
    const validationError =
        validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    const body = await request.json().catch(() => null);

    const mobile = body?.mobile;

    if (
        typeof mobile !== "string" ||
        !/^[6-9]\d{9}$/.test(mobile)
    ) {
        return authError(
            400,
            "INVALID_MOBILE",
            "Enter a valid mobile number."
        );
    }

    try {
        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthPost(
            "otp/send",
            {
                mobile,
                deviceId,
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