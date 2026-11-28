
"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";

import LeaderboardPodium from "@/components/home/LeaderboardPodium";
import LeaderboardTable from "@/components/home/LeaderboardTable";

import {
  leaderboardPlayers,
  leaderboardPeriods,
  type LeaderboardPeriod,
} from "@/config/leaderboard";

export default function Leaderboard() {
  const [activePeriod, setActivePeriod] =
    useState<LeaderboardPeriod>("Weekly");

  // Sort players according to selected period.

  const rankedPlayers = [...leaderboardPlayers].sort(
    (first, second) =>
      second.points[activePeriod] -
      first.points[activePeriod]
  );

  const topPlayers = rankedPlayers.slice(0, 3);

  return (
    <section
      id="leaderboard"
      aria-labelledby="leaderboard-heading"
      className="w-full scroll-mt-24"
    >
      {/* Section Header */}

      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D97706]">

            <Trophy
              size={23}
              strokeWidth={2}
            />

          </div>

          <div>

            <h2
              id="leaderboard-heading"
              className="text-lg font-bold text-[#081C2C] sm:text-xl"
            >
              Leaderboard
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Discover the top market predictors
            </p>

          </div>

        </div>

        {/* Period Filters */}

        <div
          aria-label="Leaderboard period"
          className="flex w-fit max-w-full items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {leaderboardPeriods.map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={activePeriod === period}
              onClick={() => setActivePeriod(period)}
              className={`
                whitespace-nowrap
                rounded-md
                px-4
                py-2
                text-xs
                font-semibold
                transition-colors
                ${
                  activePeriod === period
                    ? "bg-[#00BF83] text-[#062B36]"
                    : "text-slate-500 hover:bg-slate-100"
                }
              `}
            >
              {period}
            </button>
          ))}
        </div>

      </div>

      {/* Leaderboard Layout */}

      <div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">

        {/* Top Three Podium */}

        <LeaderboardPodium
          players={topPlayers}
          period={activePeriod}
        />

        {/* Rankings Table */}

        <LeaderboardTable
          players={rankedPlayers}
          period={activePeriod}
        />

      </div>

      {/* Demo Information */}

      <p className="mt-3 text-xs text-slate-400">
        Leaderboard rankings, player names and
        points are illustrative demo data.
      </p>

    </section>
  );
}
