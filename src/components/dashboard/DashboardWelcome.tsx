"use client";

import Link from "next/link";

import {
  ArrowUpRight,
  Sparkles,
  GraduationCap,
  LockKeyhole,
} from "lucide-react";

import { motion, useReducedMotion } from "motion/react";

import { routes } from "@/config/routes";
import { participationTheme } from "@/config/participation-theme";
import { useParticipationMode } from "@/hooks/useParticipationMode";

interface DashboardWelcomeProps {
  userName: string;
  isNewUser: boolean;
}

const candles = [
  { x: 25, y: 105, height: 35 },
  { x: 70, y: 80, height: 45 },
  { x: 115, y: 95, height: 30 },
  { x: 160, y: 55, height: 55 },
  { x: 205, y: 40, height: 45 },
  { x: 250, y: 10, height: 65 },
];

export default function DashboardWelcome({
  userName,
  isNewUser,
}: DashboardWelcomeProps) {
  const reduceMotion = useReducedMotion();

  const {
    mode,
    config,
    isPracticeMode,
  } = useParticipationMode();

  const theme = participationTheme[mode];

  const ModeIcon = isPracticeMode
    ? GraduationCap
    : LockKeyhole;

  const description = isPracticeMode
    ? isNewUser
      ? "Start your market prediction journey with virtual funds. Explore practice contests without risking real money."
      : "Ready for your next practice prediction? Track your performance and improve your market prediction skills."
    : "Your real-market participation dashboard will be available once Real Mode is enabled.";

  return (
    <section
      className="relative isolate overflow-hidden rounded-2xl border p-5 text-white shadow-sm transition-colors duration-300 sm:p-7 lg:p-8"
      style={{
        backgroundColor: theme.bannerBackground,
        borderColor: theme.bannerBorder,
      }}
    >

      {/* Background Glow */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full opacity-15 blur-[90px]"
        style={{
          backgroundColor: theme.candleColor,
        }}
      />

      {/* Welcome Content */}

      <div className="relative z-10 max-w-xl">

        {/* Mode Badges */}

        <div className="mb-5 flex flex-wrap items-center gap-2">

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold tracking-wider ${
              isPracticeMode
                ? "border-blue-400/20 bg-blue-400/10 text-blue-300"
                : "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
            }`}
          >
            <Sparkles size={13} />

            YOUR MARKET JOURNEY
          </span>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <ModeIcon size={14} />

            {config.label}
          </span>

        </div>

        {/* Welcome Heading */}

        <p
          className={`text-sm font-medium sm:text-base ${theme.headingClass}`}
        >
          {!isPracticeMode
            ? "Welcome to Real Mode,"
            : isNewUser
              ? "Welcome to MarketPe,"
              : "Welcome back,"}
        </p>

        <h2 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          {userName}!
        </h2>

        {/* Mode-specific Description */}

        <p className="mt-3 max-w-sm text-sm leading-6 text-[#B9D2D9]">
          {description}
        </p>

        {/* Mode-specific Action Button */}

        {isPracticeMode ? (
          <Link
            href={routes.dashboardContests}
            className={`mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition-colors ${theme.buttonClass}`}
          >
            Explore Practice Contests

            <ArrowUpRight size={17} />
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="mt-6 inline-flex min-h-11 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-slate-300"
          >
            <LockKeyhole size={16} />

            Currently Unavailable
          </button>
        )}

      </div>

      {/* Animated Candlestick Illustration */}

      <motion.div
        aria-hidden="true"
        initial={
          reduceMotion
            ? false
            : { opacity: 0, x: 20 }
        }
        animate={{ opacity: 1, x: 0 }}
        transition={{
          duration: reduceMotion ? 0 : 0.6,
        }}
        className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[55%] sm:w-[42%]"
      >
        <svg
          viewBox="0 0 300 200"
          className="h-auto w-full opacity-15 lg:opacity-70"
        >

          {/* Chart Grid Lines */}

          {[30, 70, 110, 150, 190].map((y) => (
            <line
              key={y}
              x1="0"
              x2="300"
              y1={y}
              y2={y}
              stroke={theme.bannerBorder}
              strokeWidth="1"
            />
          ))}

          {/* Candlesticks */}

          {candles.map((candle, index) => {
            const color =
              index === 2
                ? "#FF9428"
                : theme.candleColor;

            return (
              <motion.g
                key={candle.x}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 15 }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                  delay: reduceMotion
                    ? 0
                    : index * 0.08,
                }}
              >

                <line
                  x1={candle.x}
                  x2={candle.x}
                  y1={candle.y - 10}
                  y2={candle.y + candle.height + 12}
                  stroke={color}
                  strokeWidth="3"
                />

                <rect
                  x={candle.x - 12}
                  y={candle.y}
                  width="24"
                  height={candle.height}
                  rx="4"
                  fill={color}
                />

              </motion.g>
            );
          })}

        </svg>
      </motion.div>

    </section>
  );
}
