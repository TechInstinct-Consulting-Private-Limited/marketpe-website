"use client";

import { useState } from "react";

import {
  GraduationCap,
  LockKeyhole,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { useParticipationMode } from "@/hooks/useParticipationMode";

import { participationTheme } from "@/config/participation-theme";
import { getDashboardData } from "@/lib/dashboard-data";

import DashboardWelcome from "./DashboardWelcome";
import DashboardStats from "./DashboardStats";
import PredictionPerformance from "./PredictionPerformance";
import DashboardQuickActions from "./DashboardQuickActions";
import DashboardMyContests from "./DashboardMyContests";
import DashboardMarketWatch from "./DashboardMarketWatch";
import UpcomingContests from "./UpcomingContests";

import type { ContestStatus } from "@/types/dashboard";

export default function UserDashboard() {
  const { user, isLoading } = useAuth();

  const { displayName } = useProfile();

  const {
    mode,
    config,
    isPracticeMode,
  } = useParticipationMode();

  const theme = participationTheme[mode];

  const ModeIcon = isPracticeMode
    ? GraduationCap
    : LockKeyhole;

  const [activeTab, setActiveTab] =
    useState<ContestStatus>("Active");

  function handleContestSelect(status: ContestStatus) {
    if (!isPracticeMode) return;

    setActiveTab(status);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    document
      .getElementById("dashboard-my-contests")
      ?.scrollIntoView({
        behavior: reduceMotion ? "instant" : "smooth",
        block: "start",
      });
  }

  // Loading State

  if (isLoading) {
    return (
      <div
        role="status"
        className="min-w-0 space-y-4"
      >
        <div className="h-56 animate-pulse rounded-2xl bg-slate-200 motion-reduce:animate-none" />

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-36 animate-pulse rounded-2xl bg-slate-200 motion-reduce:animate-none"
            />
          ))}
        </div>

        <span className="sr-only">
          Loading dashboard
        </span>
      </div>
    );
  }

  // Existing AuthGuard handles unauthenticated users.

  if (!user) {
    return null;
  }

  // Mode-specific Dashboard Data

  const dashboardData = getDashboardData(
    String(user.id),
    mode
  );

  return (
    <div className="flex w-full min-w-0 flex-col gap-5 sm:gap-6">

      {/* Dashboard Header */}

      <div className="flex flex-wrap items-start justify-between gap-3">

        <div className="min-w-0">

          <h1 className="text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">
            My Dashboard
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isPracticeMode
              ? "Build your market prediction skills with virtual funds."
              : "Track your real-market participation and performance."}
          </p>

        </div>

        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${theme.badgeClass}`}
        >
          <ModeIcon size={15} />

          {isPracticeMode
            ? "Practice Dashboard"
            : "Real Dashboard"}
        </div>

      </div>

      {/* Welcome Banner */}

      <DashboardWelcome
        userName={displayName}
        isNewUser={dashboardData.isNewUser}
      />

      {/* Real Mode Availability Notice */}

      {!isPracticeMode && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <LockKeyhole
            size={20}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div>
            <p className="text-sm font-bold text-amber-900">
              Real Mode is currently unavailable
            </p>

            <p className="mt-1 text-xs leading-5 text-amber-700">
              Real-money participation, deposits and
              withdrawals are not enabled yet.
              You can explore Practice Mode in the meantime.
            </p>
          </div>
        </div>
      )}

      {/* Account Statistics */}

      <DashboardStats
        stats={dashboardData.stats}
        onContestSelect={handleContestSelect}
      />

      {/* Performance and Market Watch */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">

        {isPracticeMode ? (
          <PredictionPerformance
            key={mode}
            performance={dashboardData.performance}
          />
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">

            <h2 className="font-bold text-[#081C2C]">
              Prediction Performance
            </h2>

            <div className="mt-5 rounded-xl bg-slate-50 px-4 py-12 text-center">

              <LockKeyhole
                size={28}
                className="mx-auto mb-3 text-slate-400"
              />

              <p className="text-sm font-semibold text-slate-700">
                Performance unavailable
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Real Mode is not enabled yet.
              </p>

            </div>

          </div>
        )}

        {/* Common Market Watch */}

        <DashboardMarketWatch
          markets={dashboardData.markets}
        />

      </div>

      {/* Practice Mode Quick Actions */}

      {isPracticeMode && (
        <DashboardQuickActions />
      )}

      {/* Practice Mode Contest Activity */}

      {isPracticeMode && (
        <div className="grid min-w-0 grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">

          <DashboardMyContests
            key={mode}
            contests={dashboardData.contests}
            stats={dashboardData.stats}
            activeTab={activeTab}
            onTabChange={setActiveTab}
          />

          <UpcomingContests
            contests={dashboardData.upcomingContests}
          />

        </div>
      )}

      {/* Preview Information */}

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center">

        <p className="text-xs leading-5 text-slate-500">

          {config.label} is currently in frontend preview.

          {" "}

          {isPracticeMode
            ? "Account and contest statistics are illustrative."
            : "Real account statistics are unavailable."}

          {" "}

          Market prices are illustrative.
          No financial transactions are performed.

        </p>

      </div>

    </div>
  );
}