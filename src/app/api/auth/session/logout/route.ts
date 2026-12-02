
import { NextResponse } from "next/server";

import { backendAuthPost } from "@/lib/server/backend-auth";
import { getBrowserDeviceId } from "@/lib/server/browser-device";

import {
    getAuthCookies,
    clearAuthCookies,
} from "@/lib/server/auth-cookies";

import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

function logoutSuccess() {
    return NextResponse.json(
        {
            success: true,
            data: {
                loggedOut: true,
            },
        },
        {
            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
}

export async function POST(request: Request) {
    const validationError = validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    try {
        let { accessToken, refreshToken } =
            await getAuthCookies();

        if (!accessToken && !refreshToken) {
            await clearAuthCookies();

            return logoutSuccess();
        }

        const deviceId = await getBrowserDeviceId();

        async function refreshForLogout(): Promise<boolean> {
            if (!refreshToken) {
                return false;
            }

            const response = await backendAuthPost(
                "session/refresh",
                { refreshToken },
                { deviceId }
            );

            if (response.status === 401) {
                return false;
            }

            if (!response.ok) {
                throw new Error("Session refresh failed.");
            }

            const result = await response.json();

            if (
                result?.success !== true ||
                typeof result?.data?.token !== "string" ||
                typeof result?.data?.refreshToken !== "string"
            ) {
                throw new Error("Invalid session response.");
            }

            accessToken = result.data.token;
            refreshToken = result.data.refreshToken;

            return true;
        }

        if (!accessToken) {
            const refreshed = await refreshForLogout();

            if (!refreshed) {
                await clearAuthCookies();

                return logoutSuccess();
            }
        }

        let response = await backendAuthPost(
            "session/logout",
            {},
            {
                deviceId,
                accessToken: accessToken!,
            }
        );

        if (response.status === 401 && refreshToken) {
            const refreshed = await refreshForLogout();

            if (refreshed) {
                response = await backendAuthPost(
                    "session/logout",
                    {},
                    {
                        deviceId,
                        accessToken: accessToken!,
                    }
                );
            }
        }

        if (response.status === 401) {
            await clearAuthCookies();

            return logoutSuccess();
        }

        if (!response.ok) {
            return authError(
                503,
                "LOGOUT_FAILED",
                "Unable to complete logout. Please try again."
            );
        }

        const result = await response.json();

        if (
            result?.success !== true ||
            result?.data?.loggedOut !== true
        ) {
            return authError(
                502,
                "LOGOUT_FAILED",
                "Unable to confirm logout."
            );
        }

        await clearAuthCookies();

        return logoutSuccess();

    } catch {
        return authError(
            503,
            "LOGOUT_FAILED",
            "Unable to complete logout. Please try again."
        );
    }
}
