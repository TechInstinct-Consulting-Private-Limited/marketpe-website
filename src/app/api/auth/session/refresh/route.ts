
import { backendAuthPost } from "@/lib/server/backend-auth";
import { getBrowserDeviceId } from "@/lib/server/browser-device";
import { handleSessionResponse } from "@/lib/server/auth-response";

import { getAuthCookies } from "@/lib/server/auth-cookies";

import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

export async function POST(request: Request) {
    const validationError = validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    try {
        const { refreshToken } = await getAuthCookies();

        if (!refreshToken) {
            return authError(
                401,
                "AUTH_REQUIRED",
                "Please sign in again."
            );
        }

        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthPost(
            "session/refresh",
            { refreshToken },
            { deviceId }
        );

        return await handleSessionResponse(response);

    } catch {
        return authError(
            503,
            "AUTH_SERVICE_UNAVAILABLE",
            "Unable to refresh your session."
        );
    }
}
