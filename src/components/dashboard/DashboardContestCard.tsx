"use client";

import { useRouter } from "next/navigation";

import MyContestCard from "@/components/contests/MyContestCard";

import { useParticipationMode } from "@/hooks/useParticipationMode";

import { routes } from "@/config/routes";

import type { DashboardContest } from "@/types/dashboard";

interface DashboardContestCardProps {
  contest: DashboardContest;
}

export default function DashboardContestCard({
  contest,
}: DashboardContestCardProps) {
  const router = useRouter();

  const { mode } = useParticipationMode();

  if (contest.mode !== mode) {
    return null;
  }

  return (
    <MyContestCard
      contest={contest}
      timeLabel={contest.timeLabel}
      onAction={() => {
        router.push(routes.myContests);
      }}
    />
  );
}