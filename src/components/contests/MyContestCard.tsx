"use client";

import { Clock } from "lucide-react";

import {
  myContestStatusConfig,
  contestTypeConfig,
} from "@/config/contest-ui";

import { instrumentConfig } from "@/config/dashboard";

import {
  PARTICIPATION_MODES,
} from "@/config/participation";

import type {
  UnifiedMyContest,
} from "@/types/contest";

interface MyContestCardProps {
  contest: UnifiedMyContest;
  timeLabel?: string;
  onAction: (contest: UnifiedMyContest) => void;
}

const formatAmount = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

export default function MyContestCard({
  contest,
  timeLabel,
  onAction,
}: MyContestCardProps) {
  const instrument =
    instrumentConfig[contest.market.instrument];

  const type = contestTypeConfig[contest.type];

  const status =
    myContestStatusConfig[contest.status];

  const mode =
    PARTICIPATION_MODES[contest.mode];

  const InstrumentIcon = instrument.icon;
  const TypeIcon = type.icon;
  const StatusIcon = status.icon;
  const ActionIcon = status.actionIcon;

  const isActive = contest.status === "Active";
  const isWon = contest.status === "Won";

  const referencePrice = isActive
    ? contest.market.currentPrice
    : contest.closingPrice;

  const difference =
    referencePrice === null
      ? null
      : Math.abs(
          contest.predictedPrice - referencePrice
        );

  const resultLabel = isActive
    ? "Prediction Difference"
    : isWon
      ? "Total Winnings"
      : "Result";

  const resultValue = isActive
    ? difference === null
      ? "--"
      : `${formatAmount(difference)}${
          contest.market.instrument === "crypto"
            ? ""
            : " pts"
        }`
    : isWon
      ? contest.winnings === null
        ? "--"
        : `+${formatAmount(contest.winnings)}`
      : "Not Won";

  return (
    <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:shadow-md">

      {/* Contest Header */}

      <div className="flex items-start gap-2.5">

        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: instrument.background,
            color: instrument.color,
          }}
        >
          <InstrumentIcon
            size={22}
            strokeWidth={1.8}
          />
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="break-words text-sm font-bold text-[#081C2C]">
            {contest.market.name}
          </h3>

          <div
            className="mt-1 flex items-center gap-1 text-[11px] font-semibold"
            style={{ color: type.color }}
          >
            <TypeIcon
              size={12}
              className="shrink-0"
            />

            {type.label}
          </div>

          <p className="mt-1 break-all text-[10px] text-slate-400">
            #{contest.contestId}
          </p>

        </div>

        <span
          className="inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1.5 text-[10px] font-bold"
          style={{
            color: status.color,
            backgroundColor: status.background,
          }}
        >
          <StatusIcon size={13} />

          {status.label}
        </span>

      </div>

      {/* Prediction & Reference Price */}

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">

        <div className="min-w-0">

          <p className="text-[11px] font-medium text-slate-500">
            Your Prediction
          </p>

          <p className="mt-1.5 break-words text-base font-bold tabular-nums text-[#081C2C] sm:text-lg">
            {formatAmount(contest.predictedPrice)}
          </p>

        </div>

        <div className="min-w-0 text-right">

          <p className="text-[11px] font-medium text-slate-500">
            {isActive
              ? "Current Price"
              : "Closing Price"}
          </p>

          <p className="mt-1.5 break-words text-base font-bold tabular-nums text-[#081C2C] sm:text-lg">
            {referencePrice === null
              ? "--"
              : formatAmount(referencePrice)}
          </p>

        </div>

      </div>

      {/* Entry Fee & Dynamic Result */}

      <div
        className="mt-4 grid grid-cols-2 gap-3 rounded-xl p-3"
        style={{
          backgroundColor: status.background,
        }}
      >

        <div className="min-w-0">

          <p className="text-[11px] font-medium text-slate-500">
            Entry Fee
          </p>

          <p className="mt-1 break-words text-sm font-bold tabular-nums text-[#081C2C]">
            {contest.entryFee === 0
              ? "Free"
              : formatAmount(contest.entryFee)}
          </p>

          {contest.entryFee > 0 && (
            <p className="mt-0.5 text-[10px] text-slate-500">
              {mode.displayCurrency}
            </p>
          )}

        </div>

        <div className="min-w-0 text-right">

          <p
            className="text-[10px] font-medium"
            style={{ color: status.color }}
          >
            {resultLabel}
          </p>

          <p
            className="mt-1 break-words text-sm font-bold tabular-nums sm:text-base"
            style={{ color: status.color }}
          >
            {resultValue}
          </p>

          {isWon && contest.winnings !== null && (
            <p
              className="mt-0.5 text-[10px]"
              style={{ color: status.color }}
            >
              {mode.displayCurrency}
            </p>
          )}

        </div>

      </div>

      {/* Contest Time & Mode */}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">

        <span className="flex items-center gap-1.5 text-[11px] text-slate-500">

          <Clock
            size={14}
            className="shrink-0"
          />

          {timeLabel ??
            (isActive
              ? "Contest in progress"
              : "Contest completed")}

        </span>

        <span
          className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
            contest.mode === "practice"
              ? "bg-blue-50 text-blue-700"
              : "bg-emerald-50 text-emerald-700"
          }`}
        >
          {mode.shortLabel}
        </span>

      </div>

      {/* Full Width Outlined Action */}

      <div className="mt-auto pt-4">

        <button
          type="button"
          onClick={() => onAction(contest)}
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border bg-white px-3 py-2.5 text-xs font-bold transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:text-sm"
          style={{
            color: status.color,
            borderColor: status.color,
          }}
        >
          <ActionIcon size={16} />

          {status.action}
        </button>

      </div>

    </article>
  );
}