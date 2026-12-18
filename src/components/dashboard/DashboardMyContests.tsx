
"use client";

import Link from "next/link";
import {
  Trophy,
  ChevronRight,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import DashboardContestCard from "./DashboardContestCard";
import DashboardEmptyState from "./DashboardEmptyState";

import {
  contestStatuses,
  contestStatusConfig,
} from "@/config/dashboard";

import { routes } from "@/config/routes";

import type {
  ContestStatus,
  DashboardContest,
  DashboardStatsData,
} from "@/types/dashboard";

interface DashboardMyContestsProps {
  contests: DashboardContest[];
  stats: DashboardStatsData;
  activeTab: ContestStatus;
  onTabChange: (status: ContestStatus) => void;
}

export default function DashboardMyContests({
  contests,
  stats,
  activeTab,
  onTabChange,
}: DashboardMyContestsProps) {
  const reduceMotion = useReducedMotion();

  const counts: Record<ContestStatus, number> = {
    Active: stats.activeContests,
    Won: stats.wonContests,
    Lost: stats.lostContests,
  };

  const filteredContests = contests
    .filter((contest) => contest.status === activeTab)
    .slice(0, 2);

  return (
    <section
      id="dashboard-my-contests"
      className="min-w-0 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
    >

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D97706]">
            <Trophy size={21} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#081C2C] sm:text-lg">
              My Contests
            </h2>

            <p className="text-xs text-slate-500">
              Track your contest activity
            </p>
          </div>

        </div>

        <Link
          href={routes.myContests}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#00865D] hover:underline"
        >
          View All
          <ChevronRight size={15} />
        </Link>

      </div>

      <div
        role="group"
        aria-label="Contest status"
        className="mt-5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1"
      >

        {contestStatuses.map((item) => {
          const config = contestStatusConfig[item];
          const Icon = config.icon;
          const isActive = activeTab === item;

          return (
            <button
              key={item}
              type="button"
              aria-pressed={isActive}
              onClick={() => onTabChange(item)}
              className={`flex min-w-0 items-center justify-center gap-1 rounded-lg px-1 py-2.5 text-[11px] font-semibold transition-colors sm:gap-2 sm:px-3 sm:text-sm ${
                isActive
                  ? "bg-white shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              style={
                isActive
                  ? { color: config.color }
                  : undefined
              }
            >
              <Icon
                size={15}
                className="hidden shrink-0 min-[400px]:block"
              />

              {item}

              <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] tabular-nums">
                {counts[item]}
              </span>
            </button>
          );
        })}

      </div>

      <AnimatePresence mode="wait" initial={false}>

        <motion.div
          key={activeTab}
          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 6 }
          }
          animate={{ opacity: 1, y: 0 }}
          exit={{
            opacity: reduceMotion ? 1 : 0,
            y: reduceMotion ? 0 : -4,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.18,
          }}
          className="mt-4"
        >

          {filteredContests.length > 0 ? (
            <>

              <div className="grid min-w-0 grid-cols-1 gap-3 2xl:grid-cols-2">

                {filteredContests.map((contest) => (
                  <DashboardContestCard
                    key={contest.id}
                    contest={contest}
                  />
                ))}

              </div>

              <p className="mt-4 text-center text-[11px] text-slate-400">
                Showing {filteredContests.length} of{" "}
                {counts[activeTab]} demo contests
              </p>

            </>
          ) : (
            <DashboardEmptyState
              icon={Trophy}
              title={`No ${activeTab.toLowerCase()} contests`}
              description={
                activeTab === "Active"
                  ? "You haven't joined any active contests. Explore available contests to get started."
                  : "Your completed contest results will appear here."
              }
              actionLabel="Explore Contests"
              actionHref={routes.dashboardContests}
            />
          )}

        </motion.div>

      </AnimatePresence>

    </section>
  );
}
