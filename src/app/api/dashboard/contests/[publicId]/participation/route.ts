import { NextResponse } from "next/server";

import { backendProtectedRequest } from "@/lib/server/backend-protected";

const PUBLIC_ID_PATTERN = /^[a-z0-9][a-z0-9-]{2,79}$/i;

type RouteContext = {
    params: Promise<{ publicId: string }>;
};

export async function GET(
    _request: Request,
    context: RouteContext
) {
    const { publicId } = await context.params;

    if (!PUBLIC_ID_PATTERN.test(publicId)) {
        return NextResponse.json(
            {
                success: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Invalid contest identifier.",
                },
            },
            {
                status: 400,
                headers: {
                    "Cache-Control": "no-store",
                },
            }
        );
    }

    return backendProtectedRequest(
        `contests/${publicId}/participation`
    );
}