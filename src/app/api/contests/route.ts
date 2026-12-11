import { NextRequest, NextResponse } from "next/server";

import {
  backendDashboardGet,
  DASHBOARD_STATUSES,
  type DashboardStatus,
} from "@/lib/server/backend-contests";

export async function GET(request: NextRequest) {
  const candidate = String(
    request.nextUrl.searchParams.get("status") ?? "ALL"
  ).toUpperCase();

  if (!DASHBOARD_STATUSES.includes(candidate as DashboardStatus)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_CONTEST_FILTER",
          message: "Invalid contest filter.",
        },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const dashboard = await backendDashboardGet<unknown>(
      candidate as DashboardStatus
    );

    return NextResponse.json(
      { success: true, data: dashboard },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONTESTS_UNAVAILABLE",
          message: "Contest data is currently unavailable.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
