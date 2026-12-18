import { NextRequest, NextResponse } from "next/server";

import {
  backendPublicContestsGet,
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
    const publicFeed = await backendPublicContestsGet<unknown>(
      candidate as DashboardStatus
    );

    const source = publicFeed as {
      contests: Array<Record<string, unknown>>
    };
    const contests = source.contests.map((contest) => {
      const entryFee = contest.entryFee as { amount: string; currency: "DEMO_USDT" };
      const prizePool = contest.prizePool as { amount: string };
      const instrument = contest.instrument as Record<string, unknown>;
      const market = contest.market as Record<string, unknown>;
      const participation = contest.participation as Record<string, unknown>;
      const schedule = contest.schedule as Record<string, unknown>;
      return {
        id: contest.publicId,
        title: contest.title,
        question: contest.question,
        status: contest.status,
        contestType: contest.contestType,
        instrument: { code: instrument.code, name: instrument.name },
        currentPrice: market.currentPrice,
        changePercent: market.changePercent,
        priceProvider: market.provider,
        priceObservedAt: market.observedAt,
        entryCredits: entryFee.amount,
        prizePoolCredits: prizePool.amount,
        currency: entryFee.currency,
        players: participation.players,
        playerCapacity: participation.capacity,
        fillPercent: participation.fillPercent,
        opensAt: schedule.opensAt,
        liveAt: schedule.liveAt,
        closesAt: schedule.closesAt,
      };
    });
    return NextResponse.json(
      { success: true, data: { contests } },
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
