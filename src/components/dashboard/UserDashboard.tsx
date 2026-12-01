
"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import DashboardWelcome from "./DashboardWelcome";
import DashboardStats from "./DashboardStats";
import PredictionPerformance from "./PredictionPerformance";
import DashboardQuickActions from "./DashboardQuickActions";
import DashboardMyContests from "./DashboardMyContests";
import DashboardMarketWatch from "./DashboardMarketWatch";
import UpcomingContests from "./UpcomingContests";

import { getDemoDashboardData } from "@/lib/dashboard-demo";

import type { ContestStatus } from "@/types/dashboard";

export default function UserDashboard() {
  const { user, isLoading } = useAuth();

  const [activeTab, setActiveTab] =
    useState<ContestStatus>("Active");

  function handleContestSelect(status: ContestStatus) {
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

  const dashboardData =
    getDemoDashboardData(String(user.id));

  return (
    <div className="flex w-full min-w-0 flex-col gap-5 sm:gap-6">

      {/* Dashboard Header */}

      <div className="flex flex-wrap items-start justify-between gap-3">

        <div className="min-w-0">

          <h1 className="text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">
            My Dashboard
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Your market journey at a glance.
          </p>

        </div>

        <div className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5F0E5] bg-[#EAF9F2] px-3 py-2 text-xs font-semibold text-[#00865D]">
          <ShieldCheck size={15} />
          Demo Dashboard
        </div>

      </div>

      {/* Welcome Banner */}

      <DashboardWelcome
        userName={user.name || "MarketPe User"}
        isNewUser={dashboardData.isNewUser}
      />

      {/* Account Statistics */}

      <DashboardStats
        stats={dashboardData.stats}
        onContestSelect={handleContestSelect}
      />

      {/* Performance and Market Watch */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">

        <PredictionPerformance
          performance={dashboardData.performance}
        />

        <DashboardMarketWatch
          markets={dashboardData.markets}
        />

      </div>

      {/* Quick Actions */}

      <DashboardQuickActions />

      {/* Contest Activity and Upcoming Contests */}

      <div className="grid min-w-0 grid-cols-1 items-start gap-5 2xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">

        <DashboardMyContests
          contests={dashboardData.contests}
          stats={dashboardData.stats}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />

        <UpcomingContests
          contests={dashboardData.upcomingContests}
        />

      </div>

      {/* Demo Information */}

      <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center">

        <p className="text-xs leading-5 text-slate-500">
          This dashboard uses illustrative account,
          market and contest data for demonstration.
          No real financial transactions are performed.
        </p>

      </div>

    </div>
  );
}
