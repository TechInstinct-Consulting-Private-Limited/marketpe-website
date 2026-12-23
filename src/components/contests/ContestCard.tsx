"use client";

import {
  Trophy,
  Wallet,
  Clock,
  Users,
  TrendingUp,
  TrendingDown,
  LockKeyhole,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  contestTypeConfig,
  contestLifecycleConfig,
} from "@/config/contest-ui";

import { instrumentConfig } from "@/config/dashboard";
import { useWebsiteMarketQuote, priceDirectionClass, marketTime } from "@/hooks/useLiveMarketFeed";

import {
  PARTICIPATION_MODES,
} from "@/config/participation";

import type {
  UnifiedContest,
} from "@/types/contest";

import {
  formatContestAmount,
  isZeroContestAmount,
} from "@/lib/contest-presentation";

interface ContestCardProps {
  contest: UnifiedContest;
  onAction: (contest: UnifiedContest) => void;
  timeLabel?: string;
  actionDisabled?: boolean;
}

const formatMarketAmount = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

export default function ContestCard({
  contest,
  onAction,
  timeLabel,
  actionDisabled = false,
}: ContestCardProps) {
  const reduceMotion = useReducedMotion();

  const instrument =
    instrumentConfig[contest.market.instrument] ??
    instrumentConfig.nifty;

  const type =
    contestTypeConfig[contest.type];

  const status =
    contestLifecycleConfig[contest.status];

  const mode =
    PARTICIPATION_MODES[contest.mode];

  const currencyLabel = mode.displayCurrency;

  const InstrumentIcon = instrument.icon;
  const TypeIcon = type.icon;
  const StatusIcon = status.icon;
  const ActionIcon = status.actionIcon;

  const live = useWebsiteMarketQuote(contest.market.symbol, contest.market.observedAt);
  const marketPrice = live.quote?.value ?? (contest.market.provider === "fallback" ? null : contest.market.currentPrice);
  const change = live.quote ? live.quote.changePercent : contest.market.provider === "fallback" ? null : contest.market.changePercent;

  const isPositive = (change ?? 0) >= 0;

  const TrendIcon = isPositive
    ? TrendingUp
    : TrendingDown;

  const trendColor = isPositive
    ? "#00865D"
    : "#DC2626";

  const spotsLeft = Math.max(
    0,
    contest.capacity - contest.participants
  );

  const filledPercentage = Math.min(
    100,
    Math.max(
      0,
      (contest.participants /
        Math.max(contest.capacity, 1)) * 100
    )
  );

  const isFull = spotsLeft === 0;

  const isRealMode = contest.mode === "real";

  const isDisabled =
    actionDisabled ||
    isRealMode ||
    contest.status === "DRAFT" ||
    (contest.status === "OPEN" && isFull);

  const actionLabel = isRealMode
    ? "Currently Unavailable"
    : contest.status === "OPEN" && isFull
      ? "Contest Full"
      : status.action;

  const chartData = live.quote && live.quote.history.length >= 2
    ? live.quote.history.map((point) => point.value)
    : contest.market.chartData;

  const validChart =
    chartData.length >= 2 &&
    chartData.every(Number.isFinite);

  const chartMin = validChart
    ? Math.min(...chartData)
    : 0;

  const chartMax = validChart
    ? Math.max(...chartData)
    : 0;

  const chartRange = chartMax - chartMin || 1;

  const chartPoints = validChart
    ? chartData
        .map((value, index) => {
          const x =
            (index / (chartData.length - 1)) * 100;

          const y =
            38 -
            ((value - chartMin) / chartRange) * 32;

          return `${x},${y}`;
        })
        .join(" ")
    : "";

  const defaultTimeLabel =
    contest.status === "SOON"
      ? "Opens soon"
      : contest.status === "OPEN"
        ? "Entries open"
        : contest.status === "LIVE"
          ? "Contest in progress"
          : contest.status === "CANCELLED"
            ? "Contest cancelled"
            : contest.status === "DRAFT"
              ? "Not published"
              : "Contest ended";

  return (
    <motion.article
      whileHover={
        reduceMotion ? undefined : { y: -3 }
      }
      transition={{ duration: 0.2 }}
      className="relative flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md"
    >

      {/* Dynamic Status Accent */}

      <div
        className="h-[3px] w-full"
        style={{
          backgroundColor: status.color,
        }}
      />

      <div className="flex flex-1 flex-col p-4">

        {/* Contest Header */}

        <div className="flex items-center gap-2.5">

          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl"
            style={{
              backgroundColor: instrument.background,
              color: instrument.color,
            }}
          >
            <InstrumentIcon
              size={24}
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0 flex-1">

            <h3 className="break-words text-sm font-bold text-[#081C2C] sm:text-base">
              {contest.market.name}
            </h3>

            <div
              className="mt-1 flex items-center gap-1 text-[11px] font-semibold"
              style={{ color: type.color }}
            >
              <TypeIcon
                size={13}
                className="shrink-0"
              />

              {type.label}
            </div>

          </div>

          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1.5 text-[10px] font-bold"
            style={{
              backgroundColor: status.background,
              color: status.color,
            }}
          >
            <StatusIcon size={13} />

            {status.label}
          </span>

        </div>

        {/* Market Price Section */}

        <div className="mt-4 flex min-w-0 items-center justify-between gap-3 rounded-xl bg-[#F3F8F6] p-3">

          <div className="min-w-0 flex-1">

            <p className="text-[11px] font-medium text-slate-500">
              Current Market Price
            </p>

            <p className={`mt-1 break-words text-xl font-bold tabular-nums tracking-tight transition-colors motion-reduce:transition-none ${priceDirectionClass(live.direction)}`}>
              {marketPrice === null ? "Unavailable" : formatMarketAmount(marketPrice)}
            </p>

            {change !== null && (
              <div
                className="mt-1 flex items-center gap-1 text-xs font-semibold"
                style={{ color: trendColor }}
              >
                <TrendIcon size={14} />

                {isPositive ? "+" : ""}
                {change.toFixed(2)}%
              </div>
            )}

            <p className={`mt-1 text-[10px] font-medium ${live.recent ? "text-slate-500" : "text-amber-700"}`}>
              {marketPrice === null ? "Market data unavailable" : live.label}
              {live.quote ? ` · ${marketTime(live.quote.observedAt)} IST` : ""}
            </p>

          </div>

          {/* Mini Market Chart */}

          {validChart && (
            <svg
              viewBox="0 0 100 42"
              className="h-12 w-20 shrink-0 sm:w-24"
              aria-hidden="true"
            >
              <polygon
                points={`0,42 ${chartPoints} 100,42`}
                fill={trendColor}
                opacity={0.09}
              />

              <polyline
                points={chartPoints}
                fill="none"
                stroke={trendColor}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}

        </div>

        {/* Contest Question */}

        <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-xs font-medium leading-relaxed text-slate-600 sm:text-sm">
          {contest.question}
        </p>

        {/* Prize Pool & Entry Fee */}

        <div className="mt-4 grid grid-cols-2 gap-2.5">

          <div className="min-w-0 rounded-xl border border-[#F8E7C5] bg-[#FFF8EC] p-3">

            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#B45309]">

              <Trophy
                size={15}
                className="shrink-0"
              />

              Prize Pool

            </div>

            <p className="mt-2 break-words text-lg font-bold tabular-nums text-[#92400E]">
              {formatContestAmount(contest.prizePool)}
            </p>

            <p className="mt-0.5 text-[10px] font-medium text-[#B45309]">
              {currencyLabel}
            </p>

          </div>

          <div className="min-w-0 rounded-xl border border-slate-100 bg-[#F8FAFC] p-3">

            <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">

              <Wallet
                size={15}
                className="shrink-0"
              />

              Entry Fee

            </div>

            <p className="mt-2 break-words text-lg font-bold tabular-nums text-[#081C2C]">
              {isZeroContestAmount(contest.entryFee)
                ? "Free"
                : formatContestAmount(contest.entryFee)}
            </p>

            {!isZeroContestAmount(contest.entryFee) && (
              <p className="mt-0.5 text-[10px] font-medium text-slate-500">
                {currencyLabel}
              </p>
            )}

          </div>

        </div>

        {/* Participation Progress */}

        <div className="mt-4">

          <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-[11px]">

            <span className="flex items-center gap-1.5 font-medium text-slate-500">

              <Users size={14} />

              {contest.participants} /{" "}
              {contest.capacity} joined

            </span>

            <span
              className={`font-semibold ${
                isFull
                  ? "text-red-600"
                  : "text-[#00865D]"
              }`}
            >
              {isFull
                ? "Full"
                : `${spotsLeft} spots left`}
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Contest participation"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(
              filledPercentage
            )}
            className="h-1.5 overflow-hidden rounded-full bg-slate-100"
          >

            <div
              className="h-full rounded-full bg-[#00BF83] transition-[width]"
              style={{
                width: `${filledPercentage}%`,
              }}
            />

          </div>

        </div>

        {/* Contest Time & Participation Mode */}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">

          <span className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">

            <Clock
              size={14}
              className="shrink-0"
            />

            {timeLabel ?? defaultTimeLabel}

          </span>

          <span
            className={`rounded-md px-2 py-1 text-[10px] font-semibold ${
              isRealMode
                ? "bg-emerald-50 text-emerald-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {mode.shortLabel}
          </span>

        </div>

        {/* Dynamic Full Width Action */}

        <div className="mt-auto pt-4">

          <button
            type="button"
            disabled={isDisabled}
            onClick={() => onAction(contest)}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-bold transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
            style={{
              backgroundColor: isDisabled
                ? "#F1F5F9"
                : status.background,
              color: isDisabled
                ? "#64748B"
                : status.color,
            }}
          >
            {isRealMode ? (
              <LockKeyhole size={17} />
            ) : (
              <ActionIcon size={17} />
            )}

            {actionLabel}

          </button>

        </div>

      </div>

    </motion.article>
  );
}
