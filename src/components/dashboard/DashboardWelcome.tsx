
"use client";

import Link from "next/link";
import { ArrowUpRight, Sparkles, ShieldCheck } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

import { routes } from "@/config/routes";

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

  return (
    <section className="relative isolate overflow-hidden rounded-2xl border border-[#16454B] bg-[#062B36] p-5 text-white shadow-sm sm:p-7 lg:p-8">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 -z-10 h-96 w-96 rounded-full bg-[#00BF83]/15 blur-[90px]"
      />

      <div className="relative z-10 max-w-xl">

        <div className="mb-5 flex flex-wrap items-center gap-2">

          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold tracking-wider text-emerald-300">
            <Sparkles size={13} />
            YOUR MARKET JOURNEY
          </span>

          <span className="inline-flex items-center gap-1.5 text-xs text-slate-300">
            <ShieldCheck size={14} />
            Demo Account
          </span>

        </div>

        <p className="text-sm font-medium text-emerald-200 sm:text-base">
          {isNewUser ? "Welcome to MarketPe," : "Welcome back,"}
        </p>

        <h2 className="mt-1 break-words text-2xl font-bold tracking-tight sm:text-3xl lg:text-4xl">
          {userName}!
        </h2>

        <p className="mt-3 max-w-sm text-sm leading-6 text-[#B9D2D9]">
          {isNewUser
            ? "Your market prediction journey starts here. Explore contests and make your first prediction."
            : "Ready for your next market prediction? Track your performance and explore new opportunities."}
        </p>

        <Link
          href={routes.contests}
          className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00BF83] px-4 py-3 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#32D7A3]"
        >
          Explore Contests
          <ArrowUpRight size={17} />
        </Link>

      </div>

      <motion.div
        aria-hidden="true"
        initial={reduceMotion ? false : { opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.6 }}
        className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[55%] opacity-15 sm:w-[42%] lg:opacity-70"
      >
        <svg
          viewBox="0 0 300 200"
          className="h-auto w-full"
        >
          {[30, 70, 110, 150, 190].map((y) => (
            <line
              key={y}
              x1="0"
              x2="300"
              y1={y}
              y2={y}
              stroke="#16454B"
              strokeWidth="1"
            />
          ))}

          {candles.map((candle, index) => {
            const color =
              index === 2 ? "#FF9428" : "#00BF83";

            return (
              <motion.g
                key={candle.x}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 15 }
                }
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduceMotion ? 0 : 0.4,
                  delay: reduceMotion ? 0 : index * 0.08,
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
