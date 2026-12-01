
import Link from "next/link";
import {
  CalendarDays,
  Clock,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import { instrumentConfig } from "@/config/dashboard";
import { routes } from "@/config/routes";

import { formatDashboardCurrency } from "@/lib/dashboard-demo";

import type {
  UpcomingContest,
} from "@/types/dashboard";

interface UpcomingContestsProps {
  contests: UpcomingContest[];
}

export default function UpcomingContests({
  contests,
}: UpcomingContestsProps) {
  return (
    <section className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2.5">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E9FF] text-[#7C3AED]">
            <CalendarDays size={21} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#081C2C]">
              Upcoming Contests
            </h2>

            <p className="text-xs text-slate-500">
              Discover new opportunities
            </p>
          </div>

        </div>

        <Link
          href={routes.contests}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#00865D] hover:underline"
        >
          View All
          <ChevronRight size={14} />
        </Link>

      </div>

      <div className="mt-5 space-y-3">

        {contests.map((contest) => {
          const config =
            instrumentConfig[contest.instrument];

          const Icon = config.icon;

          return (
            <article
              key={contest.id}
              className="min-w-0 rounded-xl border border-slate-200 p-3"
            >

              <div className="flex items-center gap-3">

                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: config.background,
                    color: config.color,
                  }}
                >
                  <Icon size={21} />
                </div>

                <div className="min-w-0 flex-1">

                  <h3 className="break-words text-xs font-bold text-[#081C2C] sm:text-sm">
                    {contest.name}
                  </h3>

                  <p className="mt-1 text-[11px] text-slate-500">
                    {contest.symbol}
                  </p>

                </div>

              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

                <span className="inline-flex items-center gap-1 rounded-md bg-[#FFF3DF] px-2 py-1 text-[10px] font-medium text-[#B45309]">
                  <Clock size={12} />
                  {contest.startLabel}
                </span>

                <span className="text-xs font-semibold text-[#081C2C]">
                  {contest.entryFee === 0
                    ? "Free"
                    : formatDashboardCurrency(
                        contest.entryFee
                      )}
                </span>

              </div>

              <Link
                href={routes.contests}
                className="mt-3 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#E0F8EE] px-3 py-2 text-xs font-bold text-[#00865D] transition-colors hover:bg-[#C8F1E2]"
              >
                Explore Contest
                <ArrowUpRight size={14} />
              </Link>

            </article>
          );
        })}

      </div>

      <p className="mt-4 text-center text-[11px] text-slate-400">
        Demo contest schedule
      </p>

    </section>
  );
}
