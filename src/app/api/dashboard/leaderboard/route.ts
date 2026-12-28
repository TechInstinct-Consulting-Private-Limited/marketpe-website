import { NextResponse } from "next/server";
import { backendProtectedRequest } from "@/lib/server/backend-protected";
import { parseGlobalLeaderboardEnvelope, parseLeaderboardFilters } from "@/lib/global-leaderboard-presentation";

export async function GET(request: Request) {
    let filters;
    try {
        filters = parseLeaderboardFilters(new URL(request.url).searchParams);
    } catch {
        return NextResponse.json({
            success: false, error: { code: "VALIDATION_ERROR", message: "Invalid leaderboard filters." },
        }, { status: 400, headers: { "Cache-Control": "no-store" } });
    }
    // The proxy obtains the trusted browser identity from the server session.
    // Only the two validated filters are forwarded to the Practice backend.
    const response = await backendProtectedRequest("contests/leaderboard/global", {
        searchParams: new URLSearchParams(filters),
    });
    if (!response.ok) return response;
    try {
        const data = parseGlobalLeaderboardEnvelope(await response.json(), filters);
        return NextResponse.json({ success: true, data }, { headers: { "Cache-Control": "no-store" } });
    } catch {
        return NextResponse.json({
            success: false, error: { code: "INVALID_BACKEND_RESPONSE", message: "Invalid service response." },
        }, { status: 502, headers: { "Cache-Control": "no-store" } });
    }
}
