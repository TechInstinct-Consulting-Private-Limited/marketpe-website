
import { backendAuthPost } from "@/lib/server/backend-auth";
import { getBrowserDeviceId } from "@/lib/server/browser-device";
import { handleSessionResponse } from "@/lib/server/auth-response";

import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

const MPIN_PATTERN = /^\d{6}$/;

export async function POST(request: Request) {
    const validationError = validateAuthRequest(request);

    if (validationError) {
        return validationError;
    }

    try {
        const body = await request.json().catch(() => null);

        const challengeId = body?.challengeId;
        const mpin = body?.mpin;
        const confirmMpin = body?.confirmMpin;

        if (
            typeof challengeId !== "string" ||
            !UUID_PATTERN.test(challengeId)
        ) {
            return authError(
                400,
                "OTP_CHALLENGE_INVALID",
                "Please verify your mobile number again."
            );
        }

        if (
            typeof mpin !== "string" ||
            !MPIN_PATTERN.test(mpin) ||
            typeof confirmMpin !== "string" ||
            !MPIN_PATTERN.test(confirmMpin)
        ) {
            return authError(
                400,
                "INVALID_MPIN",
                "Enter a valid 6-digit MPIN."
            );
        }

        if (mpin !== confirmMpin) {
            return authError(
                400,
                "MPIN_MISMATCH",
                "MPIN and confirmation do not match."
            );
        }

        const deviceId = await getBrowserDeviceId();

        const response = await backendAuthPost(
            "mpin/setup",
            {
                challengeId,
                deviceId,
                mpin,
                confirmMpin,
            }
        );

        return await handleSessionResponse(response);

    } catch {
        return authError(
            503,
            "AUTH_SERVICE_UNAVAILABLE",
            "Unable to complete registration. Please try again."
        );
    }
}
