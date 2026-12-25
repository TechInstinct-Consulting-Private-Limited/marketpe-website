
"use client";

import { ArrowUpRight, Clock3, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Market } from "@/config/markets";
import { useWebsiteMarketFeed, selectMarketQuote } from "@/hooks/useLiveMarketFeed";
import { homeMarketCode, presentHomeMarket, type HomePoint, type HomeQuote } from "@/lib/home-market-presentation";

interface MarketCardProps {
  market: Market;
  restQuote?: HomeQuote | null;
  clock?: number;
}

function ObservedChart({ points }: {points: HomePoint[]}) {
  if (points.length < 2) return (
    <div className="flex h-24 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 text-center text-xs text-slate-500">
      Market history unavailable
    </div>
  );
  const first = points[0], last = points[points.length - 1];
  const min = Math.min(...points.map(p => p.value));
  const max = Math.max(...points.map(p => p.value));
  const span = last.at - first.at;
  const path = points.map((p, i) => {
    const x = 8 + (p.at - first.at) / span * 264;
    const y = max === min ? 48 : 8 + (max - p.value) / (max - min) * 80;
    return (i === 0 ? "M" : "L") + x + " " + y;
  }).join(" ");
  const color = last.value > first.value ? "#00865D" : last.value < first.value ? "#E11D48" : "#64748B";
  return <div>
    <svg viewBox="0 0 280 96" className="block h-24 w-full" role="img" aria-label="Observed market price history">
      <path d={path} stroke={color} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" fill="none" vectorEffect="non-scaling-stroke"/>
    </svg>
    <p className="mt-1 text-[10px] text-slate-500">Recent observed prices</p>
  </div>;
}

export default function MarketCard({ market, restQuote = null, clock = 0 }: MarketCardProps) {
  const reduceMotion = useReducedMotion();
  const feed = useWebsiteMarketFeed();
  const code = homeMarketCode(market);
  const stream = code ? selectMarketQuote(feed, code) : {quote: null, recent: false};
  const snapshot = presentHomeMarket(code, stream, restQuote, Math.max(clock, feed.now));
  const change = snapshot.changePercent;
  const TrendIcon = change === null || change === 0 ? Minus : change > 0 ? TrendingUp : TrendingDown;
  const changeTone = change === null || change === 0 ? "bg-slate-100 text-slate-600" : change > 0
    ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-600";

  return (
    <motion.article
      id={market.id}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      transition={{ duration: 0.2 }}
      className="group flex min-w-0 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-4 transition-shadow hover:border-[#00BF83]/50 hover:shadow-lg sm:p-5"
    >
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl font-black"
          style={{ backgroundColor: market.background, color: market.color }}>
          {market.shortName}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-[#081C2C] sm:text-base">{market.name}</h3>
          <p className="mt-1 text-xs text-slate-500">{market.symbol}</p>
        </div>
        {code && <ArrowUpRight size={18} className="shrink-0 text-slate-400" aria-hidden="true"/>}
      </div>

      <div className="mt-6">
        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">Market Price</p>
        <p className="mt-1 break-words text-[25px] font-bold tracking-tight text-[#081C2C] tabular-nums sm:text-[28px]">
          {snapshot.priceLabel}
        </p>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <span className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-bold ${changeTone}`}>
          <TrendIcon size={14} aria-hidden="true"/>
          {change === null ? "Change unavailable" : `${change > 0 ? "+" : ""}${change.toFixed(2)}%`}
        </span>
        <span className={`text-xs font-medium ${snapshot.live ? "text-emerald-700" : "text-slate-500"}`}>
          {snapshot.label}
        </span>
      </div>

      <div className="mt-5 flex-1">
        <ObservedChart points={snapshot.history}/>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="flex min-w-0 items-center gap-1 text-[11px] font-medium text-slate-500">
          <Clock3 size={12} className="shrink-0" aria-hidden="true"/>
          {snapshot.updatedAt ? `Updated ${snapshot.updatedAt}` : "No verified quote"}
        </span>
        {code && <a href="#contests" className="inline-flex items-center gap-1 text-xs font-bold text-[#00865D] hover:text-[#062B36]">
          View Contests <ArrowUpRight size={14} aria-hidden="true"/>
        </a>}
      </div>
    </motion.article>
  );
}
