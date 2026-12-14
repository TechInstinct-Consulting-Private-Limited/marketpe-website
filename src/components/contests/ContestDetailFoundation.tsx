"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Coins,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  Ticket,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";

import { contestLifecycleConfig, contestTypeConfig } from "@/config/contest-ui";
import { instrumentConfig } from "@/config/dashboard";
import { routes } from "@/config/routes";
import { useContestDetail } from "@/hooks/useContestDetail";
import {
  contestTimeLabel,
  toUnifiedContest,
} from "@/lib/contest-presentation";

const LIFECYCLE_STATUSES = ["SOON", "OPEN", "LIVE", "CLOSED", "SETTLED", "CANCELLED", "DRAFT"] as const;
type LifecycleStatus = (typeof LIFECYCLE_STATUSES)[number];

function formatAmount(value: number | null | undefined) {
  return typeof value === "number"
    ? new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(value)
    : "Unavailable";
}

function formatIstDateTime(value: string | null) {
  if (!value || !Number.isFinite(Date.parse(value))) return "Not scheduled";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

function lifecycleStatus(value: string): LifecycleStatus {
  return LIFECYCLE_STATUSES.includes(value as LifecycleStatus)
    ? (value as LifecycleStatus)
    : "CANCELLED";
}

function actionCopy(status: LifecycleStatus) {
  if (status === "OPEN") {
    return {
      label: "Join Contest",
      detail: "Joining and prediction submission will be enabled in the next phase.",
    };
  }

  if (status === "SOON") {
    return { label: "Entries not open", detail: "This contest will be available when entries open." };
  }

  if (status === "LIVE") {
    return { label: "Contest in progress", detail: "This contest is currently live." };
  }

  if (status === "CLOSED") {
    return { label: "Awaiting results", detail: "Results will appear after settlement." };
  }

  if (status === "SETTLED") {
    return { label: "Results available soon", detail: "Website result viewing will be added in a later phase." };
  }

  return { label: "Contest unavailable", detail: "This contest is not available for participation." };
}

function scheduleTarget(status: LifecycleStatus, schedule: { opensAt: string | null; liveAt: string | null; closesAt: string | null }) {
  if (status === "SOON") return schedule.opensAt;
  if (status === "OPEN" && schedule.liveAt) return schedule.liveAt;
  if (status === "OPEN" || status === "LIVE") return schedule.closesAt;
  return null;
}

function currencyLabel(currency: "DEMO_USDT" | "DEMO_CREDITS") {
  return currency === "DEMO_USDT" ? "Demo USDT" : "Demo credits";
}

function prizeTierLabel(tier: { label: string; startRank: number; endRank: number }) {
  return tier.startRank === tier.endRank
    ? tier.label
    : `Ranks ${tier.startRank}–${tier.endRank}`;
}

export default function ContestDetailFoundation({ publicId }: { publicId: string }) {
  const { contest, isStale, error, refresh } = useContestDetail(publicId);
  const [now, setNow] = useState(() => Date.now());
  const refreshedTargetRef = useRef<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const detail = useMemo(() => (contest ? toUnifiedContest(contest) : null), [contest]);
  const status = lifecycleStatus(contest?.status ?? "CANCELLED");
  const target = contest ? scheduleTarget(status, contest.schedule) : null;

  useEffect(() => {
    if (!target || Date.parse(target) > now || refreshedTargetRef.current === target) return;
    refreshedTargetRef.current = target;
    void refresh();
  }, [now, refresh, target]);

  if (!contest && !error) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500">
        <LoaderCircle className="mx-auto mb-3 animate-spin text-[#00865D]" size={24} />
        Loading contest details…
      </div>
    );
  }

  if (!contest && error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center">
        <CircleAlert className="mx-auto mb-3 text-rose-700" size={25} />
        <p className="text-sm font-semibold text-rose-700">{error}</p>
        <Link href={routes.dashboardContests} className="mt-4 inline-flex text-sm font-bold text-[#00865D] hover:underline">
          Back to contests
        </Link>
      </div>
    );
  }

  if (!contest || !detail) return null;

  const lifecycle = contestLifecycleConfig[status];
  const type = contestTypeConfig[detail.type];
  const instrument = instrumentConfig[detail.market.instrument] ?? instrumentConfig.nifty;
  const InstrumentIcon = instrument.icon;
  const TypeIcon = type.icon;
  const StatusIcon = lifecycle.icon;
  const change = contest.market.changePercent;
  const isPositive = (change ?? 0) >= 0;
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;
  const observedAt = contest.market.observedAt;
  const marketStale = !observedAt || !Number.isFinite(Date.parse(observedAt)) || now - Date.parse(observedAt) > 120000;
  const remainingSpots = Math.max(0, contest.participation.capacity - contest.participation.players);
  const fillPercent = Math.min(100, Math.max(0, contest.participation.fillPercent));
  const action = actionCopy(status);

  const scheduleItems = [
    { label: "Entries open", value: contest.schedule.opensAt, icon: Ticket },
    { label: "Contest live", value: contest.schedule.liveAt, icon: Activity },
    { label: "Target time", value: contest.schedule.closesAt, icon: CalendarClock },
  ].filter((item) => item.value);

  return (
    <section className="min-w-0">
      <Link href={routes.dashboardContests} className="inline-flex items-center gap-2 text-sm font-semibold text-[#00865D] hover:underline">
        <ArrowLeft size={16} />
        Back to Contests
      </Link>

      {isStale && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
          Showing the last verified contest details while the contest service reconnects.
        </div>
      )}

      <div className="mt-5 grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="h-1" style={{ backgroundColor: lifecycle.color }} />
            <div className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: instrument.background, color: instrument.color }}>
                    <InstrumentIcon size={25} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      {contest.instrument.code}{contest.instrument.exchange ? ` · ${contest.instrument.exchange}` : ""}
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">{contest.title}</h1>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold" style={{ color: type.color, backgroundColor: type.background }}>
                        <TypeIcon size={14} />
                        {type.label}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold" style={{ color: lifecycle.color, backgroundColor: lifecycle.background }}>
                        <StatusIcon size={14} />
                        {lifecycle.label}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-5 max-w-3xl text-sm leading-6 text-slate-600">{contest.question}</p>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-[#081C2C]">Market Overview</h2>
            <div className="mt-4 rounded-xl border border-[#DCEBE5] bg-[#F0F8F5] p-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Current Market Price</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-[#081C2C]">
                    {formatAmount(contest.market.currentPrice)}
                  </p>
                  {change !== null && (
                    <span className={`mt-2 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold ${isPositive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                      <TrendIcon size={14} />
                      {isPositive ? "+" : ""}{change.toFixed(2)}%
                    </span>
                  )}
                </div>
                <div className="max-w-xs text-right text-xs leading-5 text-slate-500">
                  <p>{contest.instrument.name} · {contest.instrument.code}</p>
                  <p>{observedAt ? `Observed ${formatIstDateTime(observedAt)} IST` : "Market observation unavailable"}</p>
                  {marketStale && <p className="font-semibold text-amber-700">Last verified market snapshot</p>}
                </div>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="text-base font-bold text-[#081C2C]">Contest Schedule</h2>
            {scheduleItems.length > 0 ? (
              <ol className="mt-5 grid gap-3 sm:grid-cols-3">
                {scheduleItems.map((item, index) => {
                  const ScheduleIcon = item.icon;
                  return (
                    <li key={item.label} className="relative rounded-xl border border-slate-100 bg-slate-50 p-4">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E0F8EE] text-[#00865D]">
                        <ScheduleIcon size={16} />
                      </span>
                      <p className="mt-3 text-xs font-bold text-[#081C2C]">{item.label}</p>
                      <p className="mt-1 text-xs leading-5 text-slate-500">{formatIstDateTime(item.value)}</p>
                      {index === 0 && status === "SOON" && <p className="mt-2 text-xs font-semibold text-[#00865D]">{contestTimeLabel(detail, now)}</p>}
                    </li>
                  );
                })}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Schedule information is unavailable.</p>
            )}
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <Trophy size={19} className="text-[#B45309]" />
              <h2 className="text-base font-bold text-[#081C2C]">Prize Distribution</h2>
            </div>
            {contest.prizeDistribution.length > 0 ? (
              <><p className="mt-3 text-xs leading-5 text-slate-500">Configured percentages apply to each rank tier; range-tier allocations are shared across the ranks in that tier.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">
                {contest.prizeDistribution.map((tier) => (
                  <div key={`${tier.startRank}-${tier.endRank}`} className="flex items-center justify-between gap-3 rounded-xl border border-[#F8E7C5] bg-[#FFF8EC] px-4 py-3">
                    <div>
                      <p className="text-sm font-bold text-[#92400E]">{prizeTierLabel(tier)}</p>
                    </div>
                    <span className="shrink-0 text-lg font-bold tabular-nums text-[#92400E]">{tier.percent}%</span>
                  </div>
                ))}
              </div></>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Prize distribution is not available for this contest.</p>
            )}
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck size={19} className="text-[#00865D]" />
              <h2 className="text-base font-bold text-[#081C2C]">Contest Rules</h2>
            </div>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
              <li className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#00865D]" />Practice contests use virtual funds; real-money participation is not enabled.</li>
              <li className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#00865D]" />Prize tiers are ranked against the configured contest settlement value.</li>
              {contest.settlement.source && <li className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#00865D]" />Settlement reference: {contest.settlement.source}.</li>}
              {contest.settlement.value !== null && <li className="flex gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#00865D]" />Published settlement value: {formatAmount(contest.settlement.value)}.</li>}
            </ul>
          </article>
        </div>

        <aside className="min-w-0 xl:sticky xl:top-24 xl:self-start">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Contest Summary</p>
              <div className="mt-4 rounded-xl border border-[#F8E7C5] bg-[#FFF8EC] p-4">
                <p className="text-xs font-semibold text-[#B45309]">Total Prize Pool</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-[#92400E]">{formatAmount(contest.prizePool.amount)}</p>
                <p className="mt-1 text-xs font-semibold text-[#B45309]">{currencyLabel(contest.prizePool.currency)}</p>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#F0F8F5] p-3"><p className="text-[11px] font-semibold text-slate-500">Entry Fee</p><p className="mt-1 text-lg font-bold tabular-nums text-[#081C2C]">{formatAmount(contest.entryFee.amount)}</p><p className="mt-1 text-[11px] font-semibold text-slate-500">{currencyLabel(contest.entryFee.currency)}</p></div>
                <div className="rounded-xl bg-slate-50 p-3"><p className="text-[11px] font-semibold text-slate-500">Players</p><p className="mt-1 text-sm font-bold text-[#081C2C]">{contest.participation.players} / {contest.participation.capacity}</p></div>
              </div>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs"><span className="font-medium text-slate-500">Contest capacity</span><span className="font-bold text-[#00865D]">{fillPercent}% filled</span></div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-[#00BF83]" style={{ width: `${fillPercent}%` }} /></div>
                <p className="mt-2 text-xs text-slate-500">{remainingSpots} spots remaining</p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-slate-50 p-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Clock3 size={15} />{contestTimeLabel(detail, now)}</div>
              </div>
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3"><div className="flex items-center gap-2 text-xs font-bold text-blue-700"><Coins size={15} />Practice Mode</div><p className="mt-1 text-xs leading-5 text-blue-700">Virtual funds only. No real-money participation is available.</p></div>
              <button type="button" disabled className="flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-100 px-3 py-2.5 text-sm font-bold text-slate-500"><MapPin size={17} />{action.label}</button>
              <p className="text-center text-xs leading-5 text-slate-500">{action.detail}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
