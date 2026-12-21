"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CircleAlert, LoaderCircle, Trophy, WalletCards } from "lucide-react";

import { formatContestAmount } from "@/lib/contest-presentation";
import { practiceApi, type PracticeMyContest, type PracticeWallet, type PracticeWalletTransaction } from "@/lib/practice-api";

type Filter = "ALL" | "ACTIVE" | "WON" | "LOST";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date) : "—";
}

function formatDelta(value: string) {
  return value.startsWith("-") ? `−${formatContestAmount(value.slice(1))}` : `+${formatContestAmount(value)}`;
}

function resultLabel(entry: PracticeMyContest) {
  if (entry.entryStatus === "CANCELLED") {
    return "Cancelled";
  }

  if (entry.entryStatus === "WON") {
    return "Won";
  }

  if (entry.entryStatus === "LOST") {
    if (entry.winnerEligible === false) {
      return "Not Qualified";
    }

    if (entry.winnerEligible === true) {
      return "Qualified - No Reward";
    }

    return "Lost";
  }

  return "Active";
}

function EntryResult({ entry }: { entry: PracticeMyContest }) {
    if (entry.entryStatus === "ACTIVE") return null;

    if (entry.entryStatus === "CANCELLED") {
        return (
            <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-3">
                <p className="text-sm font-bold text-blue-800">
                    Contest Cancelled
                </p>
                <p className="mt-1 text-xs text-blue-700">
                    {entry.settlement.cancelledReason === "INSUFFICIENT_PARTICIPANTS"
                        ? "Minimum participation requirement was not met."
                        : "This contest has been cancelled."}
                </p>
                <p className="mt-2 text-xs text-blue-700">
                    Check wallet transactions for refund confirmation.
                </p>
            </div>
        );
    }

    return (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                    <p className="text-xs text-slate-500">
                        Prediction Error
                    </p>
                    <p className="mt-1 font-bold tabular-nums">
                        {entry.predictionError ?? "Unavailable"}
                    </p>
                </div>

                <div className="text-right">
                    <p className="text-xs text-slate-500">
                        Eligibility
                    </p>
                    <p className="mt-1 font-bold">
                        {entry.winnerEligible === true
                            ? "Qualified"
                            : entry.winnerEligible === false
                                ? "Not Qualified"
                                : "Unavailable"}
                    </p>
                </div>
            </div>

            {entry.settlement.source && (
                <p className="mt-3 border-t border-slate-200 pt-2 text-xs text-slate-500">
                    Settlement source: {entry.settlement.source}
                </p>
            )}
        </div>
    );
}

export default function PracticeMyContests() {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [entries, setEntries] = useState<PracticeMyContest[]>([]);
  const [wallet, setWallet] = useState<PracticeWallet | null>(null);
  const [transactions, setTransactions] = useState<PracticeWalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [nextEntries, nextWallet, history] = await Promise.all([
        practiceApi.getMyContests(filter),
        practiceApi.getWallet(),
        practiceApi.getWalletTransactions(),
      ]);
      setEntries(nextEntries);
      setWallet(nextWallet);
      setTransactions(history.transactions);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load your Practice contests.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

useEffect(() => {
    const initialLoad = window.setTimeout(() => {
        void load();
    }, 0);

    const refresh = () => {
        if (document.visibilityState === "visible") {
            void load(true);
        }
    };

    const interval = window.setInterval(refresh, 15000);

    window.addEventListener("focus", refresh);

    return () => {
        window.clearTimeout(initialLoad);
        window.clearInterval(interval);
        window.removeEventListener("focus", refresh);
    };
}, [load]);

  const counts = useMemo(() => ({
    active: entries.filter((entry) => entry.entryStatus === "ACTIVE").length,
    won: entries.filter((entry) => entry.entryStatus === "WON").length,
    lost: entries.filter((entry) => entry.entryStatus === "LOST").length,
  }), [entries]);

  return <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8"><div className="mx-auto max-w-6xl">
    <header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wide text-[#00865D]">Practice mode · Demo USDT</p><h1 className="mt-2 text-3xl font-bold text-[#081C2C]">My Contests</h1><p className="mt-2 text-sm text-slate-600">Your predictions, verified results, and Demo USDT wallet activity.</p></div><button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-60">Refresh</button></header>
    {wallet && <section className="mt-6 grid gap-3 sm:grid-cols-2"><div className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><div className="flex items-center gap-2 text-sm font-bold text-blue-900"><WalletCards size={18} />Available Demo USDT</div><p className="mt-3 text-2xl font-bold tabular-nums text-[#081C2C]">{formatContestAmount(wallet.wallet.available)}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm font-bold text-slate-700">Reserved in active contests</p><p className="mt-3 text-2xl font-bold tabular-nums text-[#081C2C]">{formatContestAmount(wallet.wallet.reserved)}</p></div></section>}
    <div className="mt-6 flex flex-wrap gap-2">{(["ALL", "ACTIVE", "WON", "LOST"] as const).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`rounded-lg px-4 py-2 text-sm font-bold ${filter === value ? "bg-[#00865D] text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}>{value === "ALL" ? "All" : `${value[0]}${value.slice(1).toLowerCase()}`} {value === "ACTIVE" ? `(${counts.active})` : value === "WON" ? `(${counts.won})` : value === "LOST" ? `(${counts.lost})` : ""}</button>)}</div>
    {error && <div className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><CircleAlert size={18} className="shrink-0" />{error}</div>}
    {loading ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500"><LoaderCircle className="mx-auto mb-3 animate-spin" />Loading your Practice activity…</div> : entries.length === 0 ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">You have not joined any matching Practice contests yet.</div> : <section className="mt-6 grid gap-4 md:grid-cols-2">{entries.map((entry) => <article key={entry.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wide text-[#00865D]">{entry.instrument.code}</p><h2 className="mt-1 text-lg font-bold text-[#081C2C]">{entry.title}</h2><p className="mt-1 text-sm text-slate-600">{entry.question}</p></div><span className={`rounded-lg px-2.5 py-1 text-xs font-bold ${entry.entryStatus === "WON" ? "bg-emerald-50 text-emerald-700" : entry.entryStatus === "LOST" ? "bg-rose-50 text-rose-700" : "bg-blue-50 text-blue-700"}`}>{resultLabel(entry)}</span></div><div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm"><div><p className="text-slate-500">Your prediction</p><p className="mt-1 font-bold tabular-nums">{entry.predictionValue}</p></div><div className="text-right"><p className="text-slate-500">Verified result</p><p className="mt-1 font-bold tabular-nums">{entry.settlement.value ?? "Pending"}</p></div><div><p className="text-slate-500">Entry fee</p><p className="mt-1 font-bold tabular-nums">{formatContestAmount(entry.entryFee)} Demo USDT</p></div><div className="text-right"><p className="text-slate-500">{entry.entryStatus === "WON" ? "Reward" : "Rank"}</p><p className="mt-1 font-bold tabular-nums">{entry.entryStatus === "WON" ? `${formatContestAmount(entry.reward)} Demo USDT` : entry.rank ? `#${entry.rank}` : "—"}</p></div></div>
      <EntryResult entry={entry} />
      <p className="mt-4 text-xs text-slate-500">Joined {formatDate(entry.joinedAt)}{entry.settledAt ? ` · Settled ${formatDate(entry.settledAt)}` : ""}</p></article>)}</section>}
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center gap-2"><Trophy size={18} className="text-[#D97706]" /><h2 className="font-bold text-[#081C2C]">Demo USDT wallet transactions</h2></div><div className="mt-4 divide-y divide-slate-100">{transactions.length === 0 ? <p className="py-4 text-sm text-slate-500">No wallet transactions yet.</p> : transactions.map((transaction) => <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><p className="font-semibold text-slate-800">{transaction.type.replaceAll("_", " ")}</p><p className="text-xs text-slate-500">{transaction.contest?.title ?? "Practice wallet"} · {formatDate(transaction.createdAt)}</p></div><p className={`font-bold tabular-nums ${transaction.availableDelta.startsWith("-") ? "text-rose-700" : "text-emerald-700"}`}>{formatDelta(transaction.availableDelta)} Demo USDT</p></div>)}</div></section>
  </div></main>;
}
