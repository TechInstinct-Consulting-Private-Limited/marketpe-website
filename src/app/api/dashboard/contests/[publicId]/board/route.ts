import { NextResponse } from "next/server";
import { backendProtectedRequest } from "@/lib/server/backend-protected";

export async function GET(
    _request: Request,
    context: { params: Promise<{ publicId: string }> }
) {
    const { publicId } = await context.params;
    if (!/^[a-z0-9][a-z0-9-]{2,79}$/i.test(publicId)) {
        return NextResponse.json({
            success: false,
            error: { code: "VALIDATION_ERROR", message: "Invalid contest identifier." },
        }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }

    return backendProtectedRequest(`contests/${publicId}/participation`, {
        searchParams: new URLSearchParams({ view: "board" }),
    });
}
