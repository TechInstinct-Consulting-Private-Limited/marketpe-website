
"use client";

import Link from "next/link";
import {
  Clock,
  TrendingUp,
  TrendingDown,
  Eye,
  ClipboardList,
} from "lucide-react";

import {
  instrumentConfig,
  contestStatusConfig,
} from "@/config/dashboard";

import { routes } from "@/config/routes";

import { formatDashboardCurrency } from "@/lib/dashboard-demo";

import type { DashboardContest } from "@/types/dashboard";

interface DashboardContestCardProps {
  contest: DashboardContest;
}

export default function DashboardContestCard({
  contest,
}: DashboardContestCardProps) {
  const instrument =
    instrumentConfig[contest.instrument];

  const status =
    contestStatusConfig[contest.status];

  const InstrumentIcon = instrument.icon;
  const StatusIcon = status.icon;

  const DirectionIcon =
    contest.prediction === "UP"
      ? TrendingUp
      : TrendingDown;

  const ActionIcon =
    contest.status === "Active"
      ? Eye
      : ClipboardList;

  const predictionColor =
    contest.prediction === "UP"
      ? "#00865D"
      : "#DC2626";

  const result =
    contest.status === "Won"
      ? `+${formatDashboardCurrency(contest.winnings)}`
      : contest.status === "Lost"
        ? "Lost"
        : "Pending";

  return (
    <article className="relative min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white">

      <div
        className="absolute inset-x-0 top-0 h-[3px]"
        style={{ backgroundColor: status.color }}
      />

      <div className="p-3 sm:p-4">

        <div className="flex items-center gap-2.5">

          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: instrument.background,
              color: instrument.color,
            }}
          >
            <InstrumentIcon size={22} />
          </div>

          <div className="min-w-0 flex-1">

            <h3 className="break-words text-sm font-bold text-[#081C2C]">
              {contest.name}
            </h3>

            <p className="mt-1 text-[11px] text-slate-500">
              {contest.symbol}
            </p>

          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-bold sm:text-xs"
            style={{
              color: status.color,
              backgroundColor: status.background,
            }}
          >
            <StatusIcon size={13} />
            {contest.status}
          </span>

        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg bg-[#F5F7FA] p-3">

          <div className="min-w-0">
            <p className="text-[10px] text-slate-500 sm:text-xs">
              Prediction
            </p>

            <p
              className="mt-1.5 flex items-center gap-1 text-xs font-bold sm:text-sm"
              style={{ color: predictionColor }}
            >
              <DirectionIcon size={15} />
              {contest.prediction}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] text-slate-500 sm:text-xs">
              Entry Fee
            </p>

            <p className="mt-1.5 break-words text-xs font-bold text-[#081C2C] sm:text-sm">
              {formatDashboardCurrency(contest.entryFee)}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-[10px] text-slate-500 sm:text-xs">
              Result
            </p>

            <p
              className="mt-1.5 break-words text-xs font-bold sm:text-sm"
              style={{
                color:
                  contest.status === "Active"
                    ? "#64748B"
                    : status.color,
              }}
            >
              {result}
            </p>
          </div>

        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={14} />
          {contest.timeLabel}
        </div>

        <Link
          href={routes.myContests}
          className="mt-4 flex min-h-10 w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition-opacity hover:opacity-80 sm:text-sm"
          style={{
            color: status.color,
            backgroundColor: status.background,
          }}
        >
          <ActionIcon size={16} />
          {status.action}
        </Link>

      </div>

    </article>
  );
}
