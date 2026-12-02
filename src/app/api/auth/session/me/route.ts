
import { NextResponse } from "next/server";

import { backendAuthGet } from "@/lib/server/backend-auth";
import { getBrowserDeviceId } from "@/lib/server/browser-device";
import { getAuthCookies } from "@/lib/server/auth-cookies";
import { authError } from "@/lib/server/auth-request";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

export async function GET() {
    try {
        const { accessToken } = await getAuthCookies();

        if (!accessToken) {
            return authError(
                401,
                "AUTH_REQUIRED",
                "Authentication is required."
            );
        }

        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthGet(
            "session/me",
            {
                deviceId,
                accessToken,
            }
        );

        if (response.status === 401) {
            return authError(
                401,
                "SESSION_INVALID",
                "Your session has expired."
            );
        }

        if (!response.ok) {
            return authError(
                503,
                "AUTH_SERVICE_UNAVAILABLE",
                "Unable to verify your session."
            );
        }

        const result = await response.json();
        const user = result?.data?.user;

        if (
            result?.success !== true ||
            result?.data?.authenticated !== true ||
            typeof user?.id !== "string" ||
            !UUID_PATTERN.test(user.id) ||
            typeof user?.mobile !== "string" ||
            !MOBILE_PATTERN.test(user.mobile)
        ) {
            return authError(
                502,
                "INVALID_SESSION_RESPONSE",
                "Invalid authentication response."
            );
        }

        return NextResponse.json(
            {
                success: true,
                data: {
                    authenticated: true,
                    user: {
                        id: user.id,
                        mobile: user.mobile,
                    },
                },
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
            "Unable to verify your session."
        );
    }
}
