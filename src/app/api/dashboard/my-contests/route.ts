import { NextRequest, NextResponse } from "next/server";

import { backendProtectedRequest } from "@/lib/server/backend-protected";

const STATUSES = new Set(["ALL", "ACTIVE", "WON", "LOST", "CANCELLED"]);

export async function GET(request: NextRequest) {
  const status = (request.nextUrl.searchParams.get("status") ?? "ALL").toUpperCase();

  if (!STATUSES.has(status)) {
    return NextResponse.json(
      { success: false, error: { code: "VALIDATION_ERROR", message: "Invalid contest status." } },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  return backendProtectedRequest("contests/mine", {
    searchParams: new URLSearchParams({ status }),
  });
}
