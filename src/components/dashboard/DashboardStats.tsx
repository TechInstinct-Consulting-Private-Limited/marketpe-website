
"use client";

import { useRouter } from "next/navigation";
import { Wallet, Timer, Trophy, CircleX } from "lucide-react";

import DashboardStatCard from "./DashboardStatCard";

import { routes } from "@/config/routes";
import { formatDashboardCurrency } from "@/lib/dashboard-demo";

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

  return (
    <section
      aria-label="Account statistics"
      className="grid min-w-0 grid-cols-2 gap-3 lg:gap-4 xl:grid-cols-4"
    >

      <DashboardStatCard
        title="Wallet Balance"
        value={formatDashboardCurrency(stats.walletBalance)}
        description="View wallet"
        icon={Wallet}
        color="#00865D"
        background="#E0F8EE"
        onClick={() => router.push(routes.wallet)}
      />

      <DashboardStatCard
        title="Active Contests"
        value={String(stats.activeContests).padStart(2, "0")}
        description="Currently participating"
        icon={Timer}
        color="#2563EB"
        background="#E8F0FF"
        onClick={() => onContestSelect("Active")}
      />

      <DashboardStatCard
        title="Won Contests"
        value={String(stats.wonContests).padStart(2, "0")}
        description="Total wins"
        icon={Trophy}
        color="#00865D"
        background="#E0F8EE"
        onClick={() => onContestSelect("Won")}
      />

      <DashboardStatCard
        title="Lost Contests"
        value={String(stats.lostContests).padStart(2, "0")}
        description="Completed contests"
        icon={CircleX}
        color="#DC2626"
        background="#FEECEC"
        onClick={() => onContestSelect("Lost")}
      />

    </section>
  );
}
