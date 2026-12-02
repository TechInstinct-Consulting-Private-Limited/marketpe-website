
import { NextResponse } from "next/server";

import { backendAuthPost } from "@/lib/server/backend-auth";
import { getBrowserDeviceId } from "@/lib/server/browser-device";
import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

export async function POST(request: Request) {
    const validationError = validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    try {
        const body = await request.json().catch(() => null);

        const mobile = body?.mobile;

        if (
            typeof mobile !== "string" ||
            !MOBILE_PATTERN.test(mobile)
        ) {
            return authError(
                400,
                "INVALID_MOBILE",
                "Enter a valid mobile number."
            );
        }

        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthPost(
            "mobile/continue",
            {
                mobile,
                deviceId,
            }
        );

        const result = await response.json();

        if (!response.ok || result?.success !== true) {
            return authError(
                response.ok ? 502 : response.status,
                result?.error?.code === "FEATURE_DISABLED"
                    ? "FEATURE_DISABLED"
                    : "AUTH_REQUEST_FAILED",
                "Unable to continue. Please try again."
            );
        }

        const next = result?.data?.next;

        if (next !== "OTP" && next !== "MPIN") {
            return authError(
                502,
                "INVALID_BACKEND_RESPONSE",
                "Invalid authentication response."
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: { next },
            },
            {
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );

    } catch {
        return authError(
            503,
            "AUTH_SERVICE_UNAVAILABLE",
            "Authentication service is unavailable."
        );
    }
}
