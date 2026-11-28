
"use client";

import {
  ArrowUpRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import MiniChart from "@/components/common/MiniChart";
import type { Market } from "@/config/markets";

interface MarketCardProps {
  market: Market;
}

export default function MarketCard({
  market,
}: MarketCardProps) {
  const reduceMotion = useReducedMotion();

  const positive = market.change >= 0;

  const TrendIcon = positive
    ? TrendingUp
    : TrendingDown;

  const formattedPrice = new Intl.NumberFormat(
    market.currency === "INR" ? "en-IN" : "en-US",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(market.price);

  return (
    <motion.article
      id={market.id}
      whileHover={
        reduceMotion ? undefined : { y: -4 }
      }
      transition={{ duration: 0.2 }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:border-[#00BF83]/50 hover:shadow-lg sm:p-5"
    >
      {/* Market Header */}

      <div className="flex items-center gap-3">

        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-black"
          style={{
            backgroundColor: market.background,
            color: market.color,
          }}
        >
          {market.shortName}
        </div>

        <div className="min-w-0 flex-1">

          <h3 className="truncate text-sm font-bold text-[#081C2C] sm:text-base">
            {market.name}
          </h3>

          <p className="mt-1 text-xs text-slate-500">
            {market.symbol}
          </p>

        </div>

        <ArrowUpRight
          size={18}
          className="shrink-0 text-slate-400 transition-colors group-hover:text-[#00865D]"
          aria-hidden="true"
        />

      </div>

      {/* Market Price */}

      <div className="mt-6">

        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
          Market Price
        </p>

        <p className="mt-1 text-[25px] font-bold tracking-tight text-[#081C2C] tabular-nums sm:text-[28px]">
          {market.currency === "USD" ? "$" : ""}
          {formattedPrice}
        </p>

      </div>

      {/* Market Percentage */}

      <div className="mt-2 flex items-center gap-2">

        <span
          className={`
            inline-flex
            items-center
            gap-1
            rounded-md
            px-2
            py-1
            text-xs
            font-bold
            ${
              positive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-red-50 text-red-600"
            }
          `}
        >
          <TrendIcon size={14} />

          {positive ? "+" : ""}
          {market.change.toFixed(2)}%
        </span>

        <span className="text-xs text-slate-400">
          Today
        </span>

      </div>

      {/* Mini Market Chart */}

      <div className="mt-5">
        <MiniChart
          data={market.chart}
          positive={positive}
        />
      </div>

      {/* Market Footer */}

      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-4">

        <span className="text-[11px] font-medium text-slate-400">
          Demo data
        </span>

        <a
          href="#contests"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#00865D] hover:text-[#062B36]"
        >
          Explore Market
          <ArrowUpRight size={14} />
        </a>

      </div>

    </motion.article>
  );
}
