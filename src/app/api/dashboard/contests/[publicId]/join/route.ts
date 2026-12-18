import {
    authError,
    validateAuthRequest,
} from "@/lib/server/auth-request";

import {
    backendProtectedRequest,
} from "@/lib/server/backend-protected";

const PUBLIC_ID_PATTERN =
    /^[a-z0-9][a-z0-9-]{2,79}$/i;

type RouteContext = {
    params: Promise<{ publicId: string }>;
};

export async function POST(
    request: Request,
    context: RouteContext
) {
    // Validate trusted Origin and JSON Content-Type.
    const requestError = validateAuthRequest(request);

    if (requestError) {
        return requestError;
    }

    // Reject explicitly cross-site browser requests.
    const fetchSite = request.headers.get("sec-fetch-site");

    if (fetchSite && fetchSite !== "same-origin") {
        return authError(
            403,
            "INVALID_ORIGIN",
            "Request origin is not allowed."
        );
    }

    // Validate contest identifier.
    const { publicId } = await context.params;

    if (!PUBLIC_ID_PATTERN.test(publicId)) {
        return authError(
            400,
            "VALIDATION_ERROR",
            "Invalid contest identifier."
        );
    }

    // Parse request body safely.
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return authError(
            400,
            "VALIDATION_ERROR",
            "Invalid JSON request."
        );
    }

    // Reject invalid request structures.
    if (
        typeof body !== "object" ||
        body === null ||
        Array.isArray(body)
    ) {
        return authError(
            400,
            "VALIDATION_ERROR",
            "Invalid join request."
        );
    }

    const payload = body as Record<string, unknown>;

    // Accept only the prediction field.
    const keys = Object.keys(payload);

    if (
        keys.length !== 1 ||
        keys[0] !== "predictionValue"
    ) {
        return authError(
            400,
            "VALIDATION_ERROR",
            "Only predictionValue is allowed."
        );
    }

    const predictionValue = payload.predictionValue;

    // Validate the prediction.
    if (
        typeof predictionValue !== "string" ||
        !/^\d{1,12}(?:\.\d{1,4})?$/.test(predictionValue) ||
        /^0(?:\.0+)?$/.test(predictionValue)
    ) {
        return authError(
            400,
            "INVALID_PREDICTION",
            "Please enter a valid prediction."
        );
    }

    // Forward once using the authenticated server-side session.
    return backendProtectedRequest(
        `contests/${publicId}/join`,
        {
            method: "POST",
            payload: {
                predictionValue,
            },
        }
    );
}
