
import { backendAuthPost } from "@/lib/server/backend-auth";
import { getBrowserDeviceId } from "@/lib/server/browser-device";
import { handleSessionResponse } from "@/lib/server/auth-response";

import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

const MOBILE_PATTERN = /^[6-9]\d{9}$/;
const MPIN_PATTERN = /^\d{6}$/;

export async function POST(request: Request) {
    const validationError = validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    try {
        const body = await request.json().catch(() => null);

        const mobile = body?.mobile;
        const mpin = body?.mpin;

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

        if (
            typeof mpin !== "string" ||
            !MPIN_PATTERN.test(mpin)
        ) {
            return authError(
                400,
                "INVALID_MPIN",
                "Enter your 6-digit MPIN."
            );
        }

        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthPost(
            "mpin/unlock",
            {
                mobile,
                deviceId,
                mpin,
            }
        );

        return await handleSessionResponse(response);

    } catch {
        return authError(
            503,
            "AUTH_SERVICE_UNAVAILABLE",
            "Unable to sign in. Please try again."
        );
    }
}
