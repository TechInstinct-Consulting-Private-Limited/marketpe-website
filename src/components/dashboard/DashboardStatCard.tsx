
"use client";

import { ArrowUpRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";

interface DashboardStatCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  color: string;
  background: string;
  onClick: () => void;
}

export default function DashboardStatCard({
  title,
  value,
  description,
  icon: Icon,
  color,
  background,
  onClick,
}: DashboardStatCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={reduceMotion ? undefined : { y: -3 }}
      whileTap={reduceMotion ? undefined : { scale: 0.98 }}
      className="group flex h-full min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-3 text-left shadow-sm transition-colors hover:border-emerald-300 focus-visible:outline-2 focus-visible:outline-[#00BF83] sm:p-5"
    >

      <div className="flex w-full items-center justify-between gap-2">

        <div
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12"
          style={{
            backgroundColor: background,
            color,
          }}
        >
          <Icon size={22} strokeWidth={1.9} />
        </div>

        <ArrowUpRight
          size={17}
          className="shrink-0 text-slate-400 transition-colors group-hover:text-[#00865D]"
        />

      </div>

      <p className="mt-4 text-xs font-medium text-slate-500 sm:text-sm">
        {title}
      </p>

      <p className="mt-1 break-words text-xl font-bold tracking-tight text-[#081C2C] tabular-nums sm:text-2xl">
        {value}
      </p>

      <p
        className="mt-2 text-[11px] font-medium leading-4 sm:text-xs"
        style={{ color }}
      >
        {description}
      </p>

    </motion.button>
  );
}
