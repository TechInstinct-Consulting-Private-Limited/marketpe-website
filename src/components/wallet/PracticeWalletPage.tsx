"use client";

import { useCallback, useEffect, useState } from "react";
import { CircleAlert, LoaderCircle, WalletCards } from "lucide-react";

import { formatContestAmount } from "@/lib/contest-presentation";
import { practiceApi, type PracticeWallet, type PracticeWalletTransaction } from "@/lib/practice-api";

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(date) : "—";
}

function formatDelta(value: string) {
  return value.startsWith("-") ? `−${formatContestAmount(value.slice(1))}` : `+${formatContestAmount(value)}`;
}

export default function PracticeWalletPage() {
  const [wallet, setWallet] = useState<PracticeWallet | null>(null);
  const [transactions, setTransactions] = useState<PracticeWalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [nextWallet, history] = await Promise.all([practiceApi.getWallet(), practiceApi.getWalletTransactions()]);
      setWallet(nextWallet);
      setTransactions(history.transactions);
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load your Practice wallet.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  return <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8"><div className="mx-auto max-w-4xl"><header className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wide text-[#00865D]">Practice mode · virtual funds</p><h1 className="mt-2 text-3xl font-bold text-[#081C2C]">Practice Wallet</h1><p className="mt-2 text-sm text-slate-600">Demo USDT only. It cannot be deposited, withdrawn, or converted.</p></div><button type="button" onClick={() => void load()} disabled={loading} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 disabled:opacity-60">Refresh</button></header>{error && <div className="mt-5 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"><CircleAlert size={18} className="shrink-0" />{error}</div>}{loading ? <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500"><LoaderCircle className="mx-auto mb-3 animate-spin" />Loading wallet…</div> : wallet && <><section className="mt-6 grid gap-4 sm:grid-cols-2"><div className="rounded-2xl border border-blue-100 bg-blue-50 p-5"><div className="flex items-center gap-2 text-sm font-bold text-blue-900"><WalletCards size={18} />Available Demo USDT</div><p className="mt-3 text-3xl font-bold tabular-nums text-[#081C2C]">{formatContestAmount(wallet.wallet.available)}</p></div><div className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm font-bold text-slate-700">Reserved for active entries</p><p className="mt-3 text-3xl font-bold tabular-nums text-[#081C2C]">{formatContestAmount(wallet.wallet.reserved)}</p></div></section><section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold text-[#081C2C]">Transaction history</h2><div className="mt-4 divide-y divide-slate-100">{transactions.length === 0 ? <p className="py-5 text-sm text-slate-500">Your wallet activity will appear here.</p> : transactions.map((transaction) => <div key={transaction.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"><div><p className="font-semibold text-slate-800">{transaction.type.replaceAll("_", " ")}</p><p className="text-xs text-slate-500">{transaction.contest?.title ?? "Practice wallet"} · {formatDate(transaction.createdAt)}</p></div><p className={`font-bold tabular-nums ${transaction.availableDelta.startsWith("-") ? "text-rose-700" : "text-emerald-700"}`}>{formatDelta(transaction.availableDelta)} Demo USDT</p></div>)}</div></section></>}</div></main>;
}
