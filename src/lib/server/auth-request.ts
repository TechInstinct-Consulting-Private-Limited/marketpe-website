import "server-only";

import { NextResponse } from "next/server";

export function authError(
    status: number,
    code: string,
    message: string
) {
    return NextResponse.json(
        {
            success: false,
            error: {
                code,
                message,
            },
        },
        {
            status,
            headers: {
                "Cache-Control": "no-store",
            },
        }
    );
}

export function validateAuthRequest(
    request: Request
): Response | null {
    const configuredOrigins =
        process.env.MARKETPE_WEB_ORIGINS ??
        process.env.MARKETPE_WEB_ORIGIN ??
        "";

    const allowedOrigins = configuredOrigins
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

    const origin = request.headers.get("origin");

    if (!origin || !allowedOrigins.includes(origin)) {
        return authError(
            403,
            "INVALID_ORIGIN",
            "Request origin is not allowed."
        );
    }

    const contentType = request.headers
        .get("content-type")
        ?.split(";")[0]
        .trim()
        .toLowerCase();

    if (contentType !== "application/json") {
        return authError(
            415,
            "INVALID_CONTENT_TYPE",
            "JSON content type is required."
        );
    }

    return null;
}
