import { NextResponse } from "next/server";

import {
  backendDashboardContestGet,
  CONTEST_PUBLIC_ID_PATTERN,
} from "@/lib/server/backend-contests";

type RouteContext = {
  params: Promise<{ publicId: string }>;
};

export async function GET(
  _request: Request,
  context: RouteContext
) {
  const { publicId } = await context.params;

  if (!CONTEST_PUBLIC_ID_PATTERN.test(publicId)) {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INVALID_CONTEST_ID",
          message: "Invalid contest identifier.",
        },
      },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const contest = await backendDashboardContestGet<unknown>(
      publicId
    );

    return NextResponse.json(
      { success: true, data: contest },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CONTEST_UNAVAILABLE",
          message: "Contest details are currently unavailable.",
        },
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
