"use client";

import { ArrowRight, TrendingDown, TrendingUp } from "lucide-react";

import { contestLifecycleConfig, contestTypeConfig } from "@/config/contest-ui";
import { instrumentConfig } from "@/config/dashboard";
import { useWebsiteMarketQuote, priceDirectionClass, marketTime } from "@/hooks/useLiveMarketFeed";
import {
  contestTimeLabel,
  formatContestAmount,
  isZeroContestAmount,
} from "@/lib/contest-presentation";
import type { UnifiedContest } from "@/types/contest";

type Props = {
  contests: UnifiedContest[];
  now: number;
  onAction: (contest: UnifiedContest) => void;
};

const formatPrice = (value: number | null) =>
  value === null
    ? "Unavailable"
    : new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value);

const currencyLabel = (currency: "DEMO_USDT") =>
  currency === "DEMO_USDT" ? "Demo USDT" : "Currency unavailable";

function ContestMarketCell({ contest }: { contest: UnifiedContest }) {
  const live = useWebsiteMarketQuote(contest.market.symbol, contest.market.observedAt);
  const value = live.quote?.value ?? (contest.market.provider === "fallback" ? null : contest.market.currentPrice);
  const change = live.quote ? live.quote.changePercent : contest.market.provider === "fallback" ? null : contest.market.changePercent;
  const TrendIcon = (change ?? 0) >= 0 ? TrendingUp : TrendingDown;
  return (
    <td className="px-3 py-4">
      <p className={`whitespace-nowrap font-bold tabular-nums transition-colors motion-reduce:transition-none ${priceDirectionClass(live.direction)}`}>{formatPrice(value)}</p>
      {change !== null && (
        <span className={`mt-1 inline-flex items-center gap-1 whitespace-nowrap text-xs font-semibold ${change >= 0 ? "text-[#00865D]" : "text-red-600"}`}>
          <TrendIcon size={13} />{change >= 0 ? "+" : ""}{change.toFixed(2)}%
        </span>
      )}
      <p className={`mt-1 text-[10px] ${live.recent ? "text-slate-500" : "text-amber-700"}`}>
        {value === null ? "Market data unavailable" : live.label}
        {live.quote ? ` · ${marketTime(live.quote.observedAt)}` : ""}
      </p>
    </td>
  );
}

export default function ContestListView({ contests, now, onAction }: Props) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-[1240px] w-full table-fixed border-collapse text-left">
        <colgroup>
          <col className="w-[24%]" />
          <col className="w-[150px]" />
          <col className="w-[135px]" />
          <col className="w-[105px]" />
          <col className="w-[155px]" />
          <col className="w-[145px]" />
          <col className="w-[115px]" />
          <col className="w-[165px]" />
          <col className="w-[145px]" />
        </colgroup>
        <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Contest</th>
            <th className="px-3 py-3">Type</th>
            <th className="px-3 py-3">Market</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-3 py-3">Prize Pool</th>
            <th className="px-3 py-3">Entry Fee</th>
            <th className="px-3 py-3">Players</th>
            <th className="px-3 py-3">Timing</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {contests.map((contest) => {
            const instrument = instrumentConfig[contest.market.instrument] ?? instrumentConfig.nifty;
            const lifecycle = contestLifecycleConfig[contest.status];
            const type = contestTypeConfig[contest.type];
            const InstrumentIcon = instrument.icon;
            const TypeIcon = type.icon;
            const StatusIcon = lifecycle.icon;

            return (
              <tr key={contest.id} className="align-top text-sm hover:bg-slate-50/70">
                <td className="px-4 py-4">
                  <div className="flex min-w-[180px] items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: instrument.background, color: instrument.color }}>
                      <InstrumentIcon size={19} />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#081C2C]">{contest.title}</p>
                      <p className="mt-1 text-xs text-slate-500">{contest.market.name}</p>
                    </div>
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: type.color }}>
                    <TypeIcon size={14} />
                    {type.label}
                  </span>
                </td>
                <ContestMarketCell contest={contest} />
                <td className="whitespace-nowrap px-3 py-4">
                  <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold" style={{ color: lifecycle.color, backgroundColor: lifecycle.background }}>
                    <StatusIcon size={13} />
                    {lifecycle.label}
                  </span>
                </td>
                <td className="px-3 py-4">
                  <p className="whitespace-nowrap font-semibold tabular-nums text-[#92400E]">
                    {formatContestAmount(contest.prizePool)}
                  </p>
                  <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-[#B45309]">
                    {currencyLabel(contest.currency ?? "DEMO_USDT")}
                  </p>
                </td>
                <td className="px-3 py-4">
                  <p className="whitespace-nowrap font-semibold tabular-nums text-[#081C2C]">
                    {isZeroContestAmount(contest.entryFee) ? "Free" : formatContestAmount(contest.entryFee)}
                  </p>
                  {!isZeroContestAmount(contest.entryFee) && (
                    <p className="mt-1 whitespace-nowrap text-[11px] font-medium text-slate-500">
                      {currencyLabel(contest.currency ?? "DEMO_USDT")}
                    </p>
                  )}
                </td>
                <td className="px-3 py-4">
                  <span className="whitespace-nowrap font-semibold text-[#081C2C]">{contest.participants} / {contest.capacity}</span>
                  <div className="mt-2 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#00BF83]" style={{ width: `${Math.min(100, Math.max(0, contest.fillPercent ?? 0))}%` }} />
                  </div>
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-xs font-medium text-slate-600">
                  {contestTimeLabel(contest, now)}
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-right">
                  <button type="button" onClick={() => onAction(contest)} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-3 py-2 text-xs font-bold transition-opacity hover:opacity-80" style={{ color: lifecycle.color, backgroundColor: lifecycle.background }}>
                    {lifecycle.action}
                    <ArrowRight size={14} />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="sr-only">{contests.length} contest cards are also available in Card View.</div>
    </div>
  );
}
