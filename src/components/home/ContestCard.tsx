
"use client";

import {
  ChartCandlestick,
  ChartNoAxesCombined,
  Landmark,
  Bitcoin,
  ArrowRight,
  Users,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import CountdownTimer from "@/components/common/CountdownTimer";
import type { Contest } from "@/config/contests";

interface ContestCardProps {
  contest: Contest;
  endTime: number | null;
  onJoin: (contest: Contest) => void;
}

const graphics = {
  market: ChartCandlestick,
  bank: Landmark,
  crypto: Bitcoin,
  sensex: ChartNoAxesCombined,
};

export default function ContestCard({
  contest,
  endTime,
  onJoin,
}: ContestCardProps) {
  const reduceMotion = useReducedMotion();

  const Graphic = graphics[contest.graphic];

  const filledPercentage = Math.min(
    100,
    Math.max(
      0,
      (contest.participants /
        Math.max(contest.capacity, 1)) *
        100
    )
  );

  const spotsLeft = Math.max(
    0,
    contest.capacity - contest.participants
  );

  return (
    <motion.article
      whileHover={
        reduceMotion ? undefined : { y: -4 }
      }
      transition={{ duration: 0.2 }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-shadow hover:shadow-xl"
    >
      {/* Graphical Contest Banner */}

      <div
        className="relative isolate flex min-h-[180px] flex-col justify-between overflow-hidden p-5"
        style={{
          backgroundColor: contest.background,
        }}
      >
        {/* Background Grid */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 opacity-10"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)",
            backgroundSize: "25px 25px",
          }}
        />

        {/* Background Glow */}

        <div
          aria-hidden="true"
          className="absolute -right-12 -top-12 -z-10 h-52 w-52 rounded-full opacity-20 blur-3xl"
          style={{
            backgroundColor: contest.accent,
          }}
        />

        {/* Contest Symbol */}

        <p
          className="text-[11px] font-bold tracking-[0.18em]"
          style={{ color: contest.accent }}
        >
          {contest.symbol}
        </p>

        {/* Banner Heading */}

        <div className="relative z-10 flex items-center gap-2">

          <div className="min-w-0 flex-1">

            <h3
              className="text-[22px] font-black leading-tight tracking-tight text-white sm:text-[25px]"
              style={{
                fontFamily:
                  "Arial, Helvetica, sans-serif",
              }}
            >
              {contest.title}

              <span
                className="block"
                style={{
                  color: contest.accent,
                }}
              >
                {contest.subtitle}
              </span>
            </h3>

          </div>

          <Graphic
            size={65}
            strokeWidth={1.5}
            className="shrink-0 transition-transform duration-300 group-hover:scale-110 motion-reduce:transform-none"
            style={{ color: contest.accent }}
            aria-hidden="true"
          />

        </div>

        {/* Demo Contest Label */}

        <div className="mt-4">

          <span className="rounded-md bg-white/10 px-2 py-1 text-[10px] font-semibold tracking-wide text-white">
            DEMO CONTEST
          </span>

        </div>
      </div>

      {/* Contest Information */}

      <div className="flex flex-1 flex-col p-4 sm:p-5">

        <h4 className="text-base font-bold text-[#081C2C]">
          {contest.name}
        </h4>

        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {contest.description}
        </p>

        {/* Countdown */}

        <div className="mt-4">
          <CountdownTimer endTime={endTime} />
        </div>

        {/* Entry and Participants */}

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">

          <div>

            <p className="text-xs text-slate-500">
              Entry Fee
            </p>

            <p className="mt-1 text-lg font-bold text-[#00865D]">
              {contest.entryFee === 0
                ? "Free"
                : `₹${contest.entryFee}`}
            </p>

          </div>

          <div className="text-right">

            <p className="text-xs text-slate-500">
              Participants
            </p>

            <div className="mt-1 flex items-center justify-end gap-1 text-sm font-bold text-[#081C2C]">

              <Users
                size={15}
                className="text-slate-400"
              />

              {contest.participants}/
              {contest.capacity}

            </div>

          </div>

        </div>

        {/* Participation Progress */}

        <div className="mt-4">

          <div
            role="progressbar"
            aria-label="Contest participation"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(
              filledPercentage
            )}
            className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full rounded-full bg-[#00BF83]"
              style={{
                width: `${filledPercentage}%`,
              }}
            />
          </div>

          <div className="mt-2 flex justify-between text-[11px]">

            <span className="font-medium text-amber-600">
              {spotsLeft} spots left
            </span>

            <span className="text-slate-400">
              {contest.capacity} total spots
            </span>

          </div>

        </div>

        {/* Join Contest Button */}

        <div className="mt-auto pt-5">

          <button
            type="button"
            onClick={() => onJoin(contest)}
            disabled={spotsLeft === 0}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#00BF83] text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00A872] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            {spotsLeft === 0
              ? "CONTEST FULL"
              : "JOIN CONTEST"}

            {spotsLeft > 0 && (
              <ArrowRight size={17} />
            )}
          </button>

        </div>

      </div>
    </motion.article>
  );
}
