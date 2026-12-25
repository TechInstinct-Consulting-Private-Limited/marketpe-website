"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, CalendarX, CircleAlert, Clock3, LoaderCircle, RefreshCw, Trophy, WalletCards, XCircle } from "lucide-react";

import { routes } from "@/config/routes";
import { practiceApi } from "@/lib/practice-api";
import { presentPracticeWallet } from "@/components/wallet/practice-wallet-presentation";
import {
    filterMyContests, MY_CONTEST_FILTERS, myContestCounts, presentMyContests,
    type MyContestCardData, type MyContestFilter,
} from "./my-contests-presentation";

const FILTER_LABELS: Record<MyContestFilter, string> = {
    ALL: "All", ACTIVE: "Active", WON: "Won", LOST: "Lost", CANCELLED: "Cancelled",
};
const STATUS = {
    ACTIVE: { label: "Active", icon: Activity, tone: "bg-emerald-50 text-[#00865D]", value: "text-[#00865D]" },
    WON: { label: "Won", icon: Trophy, tone: "bg-emerald-50 text-[#00865D]", value: "text-[#00865D]" },
    LOST: { label: "Lost", icon: XCircle, tone: "bg-rose-50 text-rose-700", value: "text-rose-700" },
    CANCELLED: { label: "Cancelled", icon: CalendarX, tone: "bg-slate-100 text-slate-600", value: "text-slate-600" },
    UNKNOWN: { label: "Status unavailable", icon: CircleAlert, tone: "bg-slate-100 text-slate-600", value: "text-slate-600" },
} as const;

function Metric({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
    return <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className={`mt-1 break-words text-base font-bold tabular-nums ${accent ? "text-[#00865D]" : "text-[#081C2C]"}`}>{value}</p>
    </div>;
}

function MyContestCard({ entry }: { entry: MyContestCardData }) {
    const status = STATUS[entry.status];
    const Icon = status.icon;
    const completed = entry.status === "WON" || entry.status === "LOST";
    const cancelled = entry.status === "CANCELLED";
    const rewardVisible = completed && entry.reward !== null;

    return <article className="flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <header className="flex min-w-0 flex-wrap items-center gap-3">
            <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${status.tone}`}><Icon size={20} /></div>
            <div className="min-w-0 flex-1">
                <h2 className="break-words text-sm font-bold leading-snug text-[#081C2C] sm:text-base">{entry.title}</h2>
                {entry.metadata && <p className="mt-0.5 text-xs text-slate-500">{entry.metadata}</p>}
            </div>
            <span className={`flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold ${status.tone}`}>
                <Icon size={12} />{status.label}
            </span>
        </header>

        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3">
            <Metric label="Your Prediction" value={entry.prediction} />
            {completed ? <Metric label="Verified Result" value={entry.actual ?? "Unavailable"} /> : <Metric label="Entry Fee" value={entry.entryFee} />}
        </div>

        {entry.status === "ACTIVE" && <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-slate-500"><Clock3 size={15} />Result status</span>
            <span className="font-semibold text-amber-700">Awaiting Result</span>
        </div>}

        {completed && <div className="space-y-2">
            <div className="grid grid-cols-2 gap-3">
                <Metric label="Entry Fee" value={entry.entryFee} />
                {entry.rank !== null ? <Metric label="Rank" value={`#${entry.rank}`} /> : <Metric label="Eligibility" value={entry.eligibility ?? "Unavailable"} />}
            </div>
            {rewardVisible && <div className={`rounded-xl border p-3 ${entry.status === "WON" ? "border-emerald-100 bg-emerald-50" : "border-slate-200 bg-slate-50"}`}>
                <div className="flex items-center gap-2">
                    <Trophy size={17} className={status.value} />
                    <p className="text-xs font-semibold text-slate-600">Reward</p>
                </div>
                <p className={`mt-1 break-words text-lg font-bold tabular-nums ${entry.status === "WON" ? "text-[#00865D]" : "text-slate-700"}`}>{entry.reward}</p>
            </div>}
            {(entry.predictionError || entry.settlementSource || (entry.rank !== null && entry.eligibility)) && <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                {entry.predictionError && <span>Prediction error: {entry.predictionError}</span>}
                {entry.rank !== null && entry.eligibility && <span>{entry.eligibility}</span>}
                {entry.settlementSource && <span>Source: {entry.settlementSource}</span>}
            </div>}
        </div>}

        {cancelled && <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
            <p className="text-xs font-semibold text-slate-700">{entry.cancellationReason}</p>
            <Link href={routes.wallet} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">Check refund in wallet <ArrowRight size={13} /></Link>
        </div>}

        <footer className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
            <div className="min-w-0 text-xs leading-relaxed text-slate-500">
                <p>{entry.joinedAt ? `Joined ${entry.joinedAt}` : "Join time unavailable"}</p>
                {entry.settledAt && <p>{cancelled ? "Cancelled" : "Settled"} {entry.settledAt}</p>}
            </div>
            {entry.publicId ? <Link href={`/dashboard/contests/${encodeURIComponent(entry.publicId)}`} className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs font-bold text-[#00865D] hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-[#00865D]">
                {entry.action}<ArrowRight size={15} />
            </Link> : <span className="text-xs font-medium text-slate-500">Details unavailable</span>}
        </footer>
    </article>;
}

function failureMessage(reason: unknown, fallback: string) {
    return reason instanceof Error && reason.message ? reason.message : fallback;
}

export default function PracticeMyContests() {
    const [filter, setFilter] = useState<MyContestFilter>("ALL");
    const [entries, setEntries] = useState<MyContestCardData[] | null>(null);
    const [wallet, setWallet] = useState<ReturnType<typeof presentPracticeWallet> | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [entryError, setEntryError] = useState("");
    const [walletError, setWalletError] = useState("");
    const pending = useRef<symbol | null>(null);

    // Filters are strictly local to one authenticated ALL response. Every
    // counter is derived from that same set, never from a filtered API result.
    const load = useCallback(async () => {
        if (pending.current !== null) return;
        const request = Symbol("my-contests");
        pending.current = request;
        setRefreshing(true);
        const [entriesResult, walletResult] = await Promise.allSettled([
            Promise.resolve().then(() => practiceApi.getMyContests("ALL")).then(presentMyContests),
            Promise.resolve().then(() => practiceApi.getWallet()).then(presentPracticeWallet),
        ]);
        if (pending.current !== request) return;
        pending.current = null;
        if (entriesResult.status === "fulfilled") {
            setEntries(entriesResult.value);
            setEntryError("");
        } else {
            setEntries(null);
            setEntryError(failureMessage(entriesResult.reason, "Unable to load your Practice contests."));
        }
        if (walletResult.status === "fulfilled") {
            setWallet(walletResult.value);
            setWalletError("");
        } else {
            setWallet(null);
            setWalletError(failureMessage(walletResult.reason, "Unable to load your Practice wallet."));
        }
        setRefreshing(false);
        setLoading(false);
    }, []);

    useEffect(() => {
        const initial = window.setTimeout(() => { void load(); }, 0);
        const refresh = () => {
            if (document.visibilityState === "visible") void load();
        };
        const interval = window.setInterval(refresh, 15000);
        window.addEventListener("focus", refresh);
        document.addEventListener("visibilitychange", refresh);
        return () => {
            pending.current = null;
            window.clearTimeout(initial);
            window.clearInterval(interval);
            window.removeEventListener("focus", refresh);
            document.removeEventListener("visibilitychange", refresh);
        };
    }, [load]);

    const counts = useMemo(() => entries === null ? null : myContestCounts(entries), [entries]);
    const visibleEntries = useMemo(() => entries === null ? null : filterMyContests(entries, filter), [entries, filter]);

    return <main className="min-h-[70vh] min-w-0 bg-[#F5F7FA] px-3 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">My Contests</h1>
                    <p className="mt-1 text-sm text-slate-500">Your Practice predictions and verified results.</p>
                </div>
                <button type="button" onClick={() => void load()} disabled={refreshing || loading} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                    <RefreshCw size={16} className={refreshing ? "motion-safe:animate-spin" : ""} />Refresh
                </button>
            </header>

            <section aria-label="Practice overview" className="rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 font-bold text-blue-800"><WalletCards size={18} />Practice Wallet</div>
                    <Link href={routes.wallet} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:underline">View Wallet <ArrowRight size={14} /></Link>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                    <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-600">Available Balance</p>
                        <p className="mt-1 break-words text-xl font-bold tabular-nums text-[#081C2C]">{wallet ? wallet.available + " Demo USDT" : (loading ? "Loading…" : "Unavailable")}</p>
                    </div>
                    <div className="min-w-0 border-t border-blue-100 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                        <Metric label="Reserved Balance" value={wallet ? wallet.reserved + " Demo USDT" : (loading ? "Loading…" : "Unavailable")} />
                    </div>
                    <div className="min-w-0 border-t border-blue-100 pt-3 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
                        <Metric label="Contests Won" value={counts ? String(counts.WON) : "—"} accent />
                    </div>
                </div>
                {walletError && <p role="alert" className="mt-3 text-xs font-medium text-rose-700">{walletError}</p>}
            </section>

            <div className="grid grid-cols-2 gap-1 rounded-xl border border-slate-200 bg-white p-1 sm:grid-cols-5" role="group" aria-label="Filter your contests">
                {MY_CONTEST_FILTERS.map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
                    className={`flex min-h-11 min-w-0 flex-wrap items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs font-semibold transition-colors sm:text-sm ${filter === value ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>
                    {FILTER_LABELS[value]} {counts !== null && <span className={`rounded px-1.5 py-0.5 text-[11px] tabular-nums ${filter === value ? "bg-white/20" : "bg-slate-100"}`}>{counts[value]}</span>}
                </button>)}
            </div>

            {loading ? <div role="status" className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                <LoaderCircle className="mx-auto mb-3 animate-spin text-blue-600" />Loading your Practice contests…
            </div> : entryError ? <div role="alert" className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                <CircleAlert size={19} className="shrink-0" /><div>{entryError}<button type="button" onClick={() => void load()} className="mt-2 block font-bold underline">Try again</button></div>
            </div> : visibleEntries !== null && visibleEntries.length === 0 ? <div className="rounded-2xl border border-slate-200 bg-white p-7 text-center">
                <Trophy size={32} className="mx-auto text-slate-400" />
                <h2 className="mt-3 font-bold text-[#081C2C]">{filter === "ALL" ? "No Practice contests yet" : `No ${FILTER_LABELS[filter].toLowerCase()} contests`}</h2>
                <p className="mt-1 text-sm text-slate-500">{filter === "ALL" || filter === "ACTIVE" ? "Explore available Practice contests and submit a prediction." : "Matching contest results will appear here."}</p>
                <Link href={routes.dashboardContests} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Explore Contests <ArrowRight size={15} /></Link>
            </div> : visibleEntries !== null ? <section aria-label="Your contest entries" className="grid min-w-0 gap-3 lg:grid-cols-2">
                {visibleEntries.map((entry) => <MyContestCard key={entry.id} entry={entry} />)}
            </section> : null}
        </div>
    </main>;
}
