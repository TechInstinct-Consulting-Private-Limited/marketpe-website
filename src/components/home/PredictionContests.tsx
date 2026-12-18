"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Trophy } from "lucide-react";
import { useRouter } from "next/navigation";

import ContestCard from "@/components/contests/ContestCard";
import ContestPreviewModal from "@/components/home/ContestPreviewModal";
import { routes } from "@/config/routes";
import { useAuth } from "@/hooks/useAuth";
import { createLoginRedirect } from "@/lib/auth-redirect";
import type { ContestLifecycleStatus, ContestType, UnifiedContest } from "@/types/contest";

const STATUS_FILTERS = [
  { id: "ALL", label: "All" },
  { id: "OPEN", label: "Open" },
  { id: "SOON", label: "Upcoming" },
  { id: "LIVE", label: "Live" },
] as const;

type StatusFilter = (typeof STATUS_FILTERS)[number]["id"];
type BackendContest = {
  id: string; title: string; question: string; status: string; contestType?: string | null;
  instrument?: { code?: string | null; name?: string | null };
  currentPrice?: number | null; changePercent?: number | null; priceProvider?: string | null; priceObservedAt?: string | null;
  entryCredits?: number | string | null; prizePoolCredits?: number | string | null; currency?: "DEMO_USDT";
  players?: number | null; playerCapacity?: number | null; fillPercent?: number | null;
  opensAt?: string | null; liveAt?: string | null; closesAt?: string | null;
};
type DashboardPayload = { contests?: BackendContest[] };
type ContestListingVariant = "featured" | "explore" | "dashboard";

interface PredictionContestsProps {
  variant?: ContestListingVariant;
}

const supportedStatuses = new Set<ContestLifecycleStatus>(["SOON", "OPEN", "LIVE", "CLOSED", "SETTLED", "CANCELLED", "DRAFT"]);
const supportedTypes = new Set<ContestType>(["DAY_OPEN", "ONE_HOUR", "MIDDAY", "CLOSING", "NEXT_DAY_CLOSE", "CUSTOM"]);

function mapInstrument(code: string | null | undefined) {
  const normalized = String(code ?? "").toUpperCase();
  if (normalized.includes("BANK")) return "bank" as const;
  if (normalized.includes("SENSEX")) return "sensex" as const;
  return "nifty" as const;
}

function toContest(source: BackendContest): UnifiedContest | null {
  if (!source || !source.id || !source.title || !source.question) return null;
  const validAmount = (value: unknown): value is number | string => typeof value === "number" ? Number.isFinite(value) && value >= 0 : typeof value === "string" && /^(0|[1-9]\d{0,12})\.\d{6}$/.test(value);
  if (source.currency !== "DEMO_USDT" || !validAmount(source.entryCredits) || !validAmount(source.prizePoolCredits)) {
    throw new Error("Invalid practice contest response.");
  }
  const rawStatus = String(source.status ?? "").toUpperCase();
  const rawType = String(source.contestType ?? "CUSTOM").toUpperCase();
  const observedAt = source.priceObservedAt ?? null;
  const observedAtMs = observedAt ? Date.parse(observedAt) : Number.NaN;

  return {
    id: source.id, title: source.title, question: source.question,
    status: supportedStatuses.has(rawStatus as ContestLifecycleStatus) ? rawStatus as ContestLifecycleStatus : "CANCELLED",
    type: supportedTypes.has(rawType as ContestType) ? rawType as ContestType : "CUSTOM",
    mode: "practice",
    market: {
      instrument: mapInstrument(source.instrument?.code), name: source.instrument?.name || source.title,
      symbol: source.instrument?.code || "", currentPrice: typeof source.currentPrice === "number" && Number.isFinite(source.currentPrice) ? source.currentPrice : null,
      changePercent: typeof source.changePercent === "number" && Number.isFinite(source.changePercent) ? source.changePercent : null,
      chartData: [], provider: source.priceProvider ?? null, observedAt,
      stale: Number.isFinite(observedAtMs) ? Date.now() - observedAtMs > 120_000 : true,
    },
    entryFee: source.entryCredits, prizePool: source.prizePoolCredits,
    participants: Number(source.players ?? 0), capacity: Number(source.playerCapacity ?? 0), fillPercent: Number(source.fillPercent ?? 0),
    opensAt: source.opensAt ?? "", startsAt: source.liveAt ?? source.opensAt ?? "", liveAt: source.liveAt ?? null,
    endsAt: source.closesAt ?? "", currency: source.currency,
  };
}

function formatCountdown(target: string | null | undefined, now: number) {
  const timestamp = target ? Date.parse(target) : Number.NaN;
  if (!Number.isFinite(timestamp)) return "Schedule unavailable";
  const remaining = Math.max(0, Math.floor((timestamp - now) / 1000));
  return [Math.floor(remaining / 3600), Math.floor((remaining % 3600) / 60), remaining % 60]
    .map((value) => String(value).padStart(2, "0")).join(":");
}

function contestTimeLabel(contest: UnifiedContest, now: number) {
  if (contest.status === "SOON") return `Opens in ${formatCountdown(contest.opensAt, now)}`;
  if (contest.status === "OPEN" && contest.liveAt) return `Live in ${formatCountdown(contest.liveAt, now)}`;
  if (contest.status === "OPEN" || contest.status === "LIVE") return `Closes in ${formatCountdown(contest.endsAt, now)}`;
  return contest.status === "SETTLED" ? "Results declared" : "Contest unavailable";
}

export default function PredictionContests({
  variant = "explore",
}: PredictionContestsProps) {
  const router = useRouter();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");
  const [selectedContest, setSelectedContest] = useState<UnifiedContest | null>(null);
  const [contests, setContests] = useState<UnifiedContest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isStale, setIsStale] = useState(false);
  // Time is intentionally initialized after hydration. Next.js prerenders this
  // Client Component, so reading the wall clock during render is unstable.
  const [now, setNow] = useState<number | null>(null);
  const requestRef = useRef<AbortController | null>(null);

  const loadContests = useCallback(async () => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    setError("");
    try {
      const response = await fetch(`/api/contests?status=${statusFilter}`, { cache: "no-store", signal: controller.signal });
      const result = await response.json() as { success?: boolean; data?: DashboardPayload };
      if (!response.ok || result.success !== true || !result.data || !Array.isArray(result.data.contests)) throw new Error("Contest data is unavailable.");
      const nextContests = result.data.contests.map(toContest).filter((contest): contest is UnifiedContest => contest !== null);
      if (!controller.signal.aborted) {
        setContests(nextContests);
        setIsStale(nextContests.some((contest) => contest.market.stale));
      }
    } catch (caught) {
      if (controller.signal.aborted) return;
      setIsStale(true);
      if (contests.length === 0) setError(caught instanceof Error ? caught.message : "Contest data is unavailable.");
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setIsLoading(false);
      }
    }
  }, [contests.length, statusFilter]);

  const selectStatusFilter = (filter: StatusFilter) => {
    if (filter === statusFilter) return;
    setContests([]);
    setIsStale(false);
    setError("");
    setIsLoading(true);
    setStatusFilter(filter);
  };

  useEffect(() => {
    void Promise.resolve().then(loadContests);
    const poller = window.setInterval(() => void loadContests(), 30_000);
    return () => { window.clearInterval(poller); requestRef.current?.abort(); };
  }, [loadContests]);

  useEffect(() => {
    const updateNow = () => setNow(Date.now());
    updateNow();
    const timer = window.setInterval(updateNow, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const timeLabels = useMemo(
    () => new Map(contests.map((contest) => [
      contest.id,
      now === null ? "Loading schedule…" : contestTimeLabel(contest, now),
    ])),
    [contests, now]
  );
  const displayedContests = useMemo(() => {
    if (variant !== "featured") return contests;

    const priority: Record<"OPEN" | "SOON" | "LIVE", number> = {
      OPEN: 0,
      SOON: 1,
      LIVE: 2,
    };

    return contests
      .map((contest, index) => ({ contest, index }))
      .sort((left, right) => {
        const leftPriority = priority[left.contest.status as keyof typeof priority] ?? 3;
        const rightPriority = priority[right.contest.status as keyof typeof priority] ?? 3;
        return leftPriority - rightPriority || left.index - right.index;
      })
      .slice(0, 6)
      .map(({ contest }) => contest);
  }, [contests, variant]);

  const navigateToContest = useCallback((contest: UnifiedContest) => {
    if (isAuthLoading) return;
    const destination = routes.dashboardContest(contest.id);
    router.push(
      isAuthenticated
        ? destination
        : createLoginRedirect(destination)
    );
  }, [isAuthenticated, isAuthLoading, router]);

  const navigateToDashboardContests = useCallback(() => {
    if (isAuthLoading) return;
    router.push(
      isAuthenticated
        ? routes.dashboardContests
        : createLoginRedirect(routes.dashboardContests)
    );
  }, [isAuthenticated, isAuthLoading, router]);

  return <section id="contests" aria-labelledby="prediction-contests-heading" className="w-full scroll-mt-24">
    <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D97706]"><Trophy size={23} strokeWidth={2} /></div><div><h2 id="prediction-contests-heading" className="text-lg font-bold text-[#081C2C] sm:text-xl">Prediction Contests</h2><p className="mt-1 text-xs text-slate-500 sm:text-sm">Practice market predictions with live contest data.</p></div></div>
      <div className="flex flex-wrap items-center gap-2">{variant !== "featured" && <div aria-label="Filter contest status" className="flex w-fit max-w-full items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">{STATUS_FILTERS.map((filter) => <button key={filter.id} type="button" aria-pressed={statusFilter === filter.id} onClick={() => selectStatusFilter(filter.id)} className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${statusFilter === filter.id ? "bg-[#00BF83] text-[#062B36]" : "text-slate-500 hover:bg-slate-100"}`}>{filter.label}</button>)}</div>}<div aria-label="Filter participation mode" className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"><button type="button" aria-pressed className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">Practice</button><button type="button" disabled title="Real contests are coming soon" className="rounded-md px-3 py-2 text-xs font-semibold text-slate-400">Real · Coming Soon</button></div></div>
    </div>
    <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-700">Practice contests use non-withdrawable demo balances. No real-money participation is available.</div>
    {isStale && contests.length > 0 && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">Showing the last verified contest snapshot while market data reconnects.</div>}
    {isLoading && contests.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-500">Loading contests…</div>}
    {error && contests.length === 0 && <div className="rounded-xl border border-rose-200 bg-rose-50 p-8 text-center"><p className="text-sm font-semibold text-rose-700">{error}</p><button type="button" onClick={() => void loadContests()} className="mt-3 text-sm font-bold text-[#00865D]">Try again</button></div>}
    {!isLoading && !error && contests.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-8 text-center"><Trophy size={32} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold text-[#081C2C]">No contests available</p></div>}
    {displayedContests.length > 0 && <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{displayedContests.map((contest) => <ContestCard key={contest.id} contest={contest} timeLabel={timeLabels.get(contest.id)} onAction={variant === "explore" ? setSelectedContest : navigateToContest} actionDisabled={variant !== "explore" && isAuthLoading} />)}</div>}
    {variant === "featured" && displayedContests.length > 0 && <div className="mt-6 flex justify-center"><button type="button" disabled={isAuthLoading} onClick={navigateToDashboardContests} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00865D] px-5 py-3 text-sm font-bold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00865D] disabled:cursor-wait disabled:opacity-60">Explore All Contests <ArrowRight size={17} /></button></div>}
    <ContestPreviewModal contest={variant === "explore" ? selectedContest : null} onClose={() => setSelectedContest(null)} />
  </section>;
}
