"use client";

import { useRouter } from "next/navigation";

import {
  Wallet,
  Timer,
  Trophy,
  CircleX,
} from "lucide-react";

import DashboardStatCard from "./DashboardStatCard";

import { routes } from "@/config/routes";

import { useParticipationMode } from "@/hooks/useParticipationMode";

import { participationTheme } from "@/config/participation-theme";

import type {
  DashboardStatsData,
  ContestStatus,
} from "@/types/dashboard";

interface DashboardStatsProps {
  stats: DashboardStatsData;
  onContestSelect: (status: ContestStatus) => void;
}

export default function DashboardStats({
  stats,
  onContestSelect,
}: DashboardStatsProps) {
  const router = useRouter();

  const {
    mode,
    config,
    isPracticeMode,
  } = useParticipationMode();

  const theme = participationTheme[mode];

  function formatCount(count: number): string {
    return isPracticeMode
      ? String(count).padStart(2, "0")
      : "--";
  }

  function handleContestClick(status: ContestStatus) {
    if (isPracticeMode) {
      onContestSelect(status);
      return;
    }

    router.push(routes.myContests);
  }

  return (
    <section
      aria-label={`${config.label} account statistics`}
      className="grid min-w-0 grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4"
    >

      {/* Wallet Balance */}

      <DashboardStatCard
        title={
          isPracticeMode
            ? "Practice Balance"
            : "Real Balance"
        }
        value="--"
        description={config.displayCurrency}
        icon={Wallet}
        color={theme.color}
        background={theme.background}
        onClick={() => router.push(routes.wallet)}
      />

      {/* Active Contests */}

      <DashboardStatCard
        title="Active Contests"
        value={formatCount(stats.activeContests)}
        description={
          isPracticeMode
            ? "Currently participating"
            : "Unavailable"
        }
        icon={Timer}
        color="#2563EB"
        background="#E8F0FF"
        onClick={() => handleContestClick("Active")}
      />

      {/* Won Contests */}

      <DashboardStatCard
        title="Won Contests"
        value={formatCount(stats.wonContests)}
        description={
          isPracticeMode
            ? "Total wins"
            : "Unavailable"
        }
        icon={Trophy}
        color="#00865D"
        background="#E0F8EE"
        onClick={() => handleContestClick("Won")}
      />

      {/* Lost Contests */}

      <DashboardStatCard
        title="Lost Contests"
        value={formatCount(stats.lostContests)}
        description={
          isPracticeMode
            ? "Completed contests"
            : "Unavailable"
        }
        icon={CircleX}
        color="#DC2626"
        background="#FEECEC"
        onClick={() => handleContestClick("Lost")}
      />

    </section>
  );
}