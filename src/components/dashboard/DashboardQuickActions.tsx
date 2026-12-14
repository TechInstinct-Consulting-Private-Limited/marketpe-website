"use client";

import Link from "next/link";

import {
  Zap,
  ArrowUpRight,
  Wallet,
  Trophy,
  ChartCandlestick,
  Medal,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { routes } from "@/config/routes";
import { useParticipationMode } from "@/hooks/useParticipationMode";

const practiceQuickActions = [
  {
    id: "wallet",
    title: "Practice Wallet",
    description: "Manage virtual funds",
    icon: Wallet,
    href: routes.wallet,
    color: "#2563EB",
    background: "#E8F0FF",
  },
  {
    id: "contests",
    title: "Practice Contests",
    description: "Explore contests",
    icon: Trophy,
    href: routes.dashboardContests,
    color: "#D97706",
    background: "#FFF3DF",
  },
  {
    id: "markets",
    title: "Markets",
    description: "Explore markets",
    icon: ChartCandlestick,
    href: routes.markets,
    color: "#00865D",
    background: "#E0F8EE",
  },
  {
    id: "rankings",
    title: "Practice Rankings",
    description: "View leaderboard",
    icon: Medal,
    href: routes.leaderboard,
    color: "#7C3AED",
    background: "#F1E9FF",
  },
];

export default function DashboardQuickActions() {
  const reduceMotion = useReducedMotion();

  const { isPracticeMode } = useParticipationMode();

  // Real Mode actions are not enabled yet.

  if (!isPracticeMode) {
    return null;
  }

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

      {/* Section Header */}

      <div className="mb-5 flex items-center gap-3">

        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8F0FF] text-[#2563EB]">
          <Zap size={21} />
        </div>

        <div>

          <h2 className="text-base font-bold text-[#081C2C] sm:text-lg">
            Quick Actions
          </h2>

          <p className="text-xs text-slate-500">
            Explore your practice account
          </p>

        </div>

      </div>

      {/* Practice Quick Actions */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">

        {practiceQuickActions.map((action) => {
          const Icon = action.icon;

          return (
            <motion.div
              key={action.id}
              whileHover={
                reduceMotion
                  ? undefined
                  : { y: -3 }
              }
              whileTap={
                reduceMotion
                  ? undefined
                  : { scale: 0.98 }
              }
              className="min-w-0"
            >

              <Link
                href={action.href}
                className="group relative flex h-full min-w-0 flex-col items-center rounded-xl border border-slate-200 bg-white px-2 py-4 text-center transition-colors hover:border-blue-200 hover:bg-blue-50/40 focus-visible:outline-2 focus-visible:outline-blue-600 sm:px-3"
              >

                <ArrowUpRight
                  size={14}
                  className="absolute right-2 top-2 text-slate-400 transition-colors group-hover:text-blue-600"
                />

                <div
                  className="flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{
                    color: action.color,
                    backgroundColor: action.background,
                  }}
                >
                  <Icon
                    size={24}
                    strokeWidth={1.8}
                  />
                </div>

                <h3 className="mt-3 text-xs font-bold text-[#081C2C] sm:text-sm">
                  {action.title}
                </h3>

                <p className="mt-1 text-[11px] text-slate-500">
                  {action.description}
                </p>

              </Link>

            </motion.div>
          );
        })}

      </div>

    </section>
  );
}
