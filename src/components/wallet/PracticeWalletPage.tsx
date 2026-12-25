"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    ArrowDownLeft, ArrowUpRight, ChevronDown, CircleAlert, CircleCheck, Gift,
    History, LoaderCircle, RefreshCw, RotateCcw, ShieldCheck, Trophy, WalletCards,
} from "lucide-react";
import { practiceApi } from "@/lib/practice-api";
import {
    appendWalletPage, canLoadMore, filterWalletTransactions, loadPracticeWalletSnapshot,
    presentWalletPage, refreshWalletHistory, WALLET_FILTERS,
    type WalletFilter, type WalletHistory, type WalletTransaction, type PracticeWalletView,
} from "./practice-wallet-presentation";

type Wallet = PracticeWalletView;
const FILTER_LABEL: Record<WalletFilter, string> = { ALL: "All", ENTRIES: "Entries", REWARDS: "Rewards", REFUNDS: "Refunds" };
const ICONS = { WELCOME: Gift, ENTRY_RESERVED: ArrowUpRight, ENTRY_SETTLED: CircleCheck, REWARD_CREDITED: Trophy, ENTRY_REFUNDED: RotateCcw };
const TONES = {
    credit: "bg-emerald-50 text-[#00865D]",
    debit: "bg-rose-50 text-rose-700",
    neutral: "bg-slate-100 text-slate-600",
} as const;
const AMOUNT_TONES = { credit: "text-[#00865D]", debit: "text-rose-700", neutral: "text-[#081C2C]" } as const;

function message(reason: unknown, fallback: string) {
    return reason instanceof Error && reason.message ? reason.message : fallback;
}

function BalanceMetric({ label, value }: { label: string; value: string }) {
    return <div className="min-w-0">
        <p className="text-xs font-medium text-slate-600">{label}</p>
        <p className="mt-1 break-words text-lg font-bold tabular-nums text-[#081C2C]">{value}</p>
    </div>;
}

function WalletSummary({ wallet, error }: { wallet: Wallet | null; error: string }) {
    const fallback = error ? "Unavailable" : "Loading…";
    return <section aria-label="Practice wallet balance" className="rounded-2xl border border-blue-100 bg-blue-50 p-4 sm:p-6">
        <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700"><WalletCards size={22}/></div>
            <div className="min-w-0">
                <p className="text-sm font-semibold text-blue-800">Available Practice Balance</p>
                <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <p className="break-all text-3xl font-bold tabular-nums tracking-tight text-[#081C2C] sm:text-4xl">{wallet?.available ?? fallback}</p>
                    {wallet && <span className="text-sm font-semibold text-blue-700">Demo USDT</span>}
                </div>
            </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-blue-100 pt-4 sm:gap-5">
            <BalanceMetric label="Reserved Balance" value={wallet ? wallet.reserved + " Demo USDT" : fallback}/>
            <div className="min-w-0 border-l border-blue-100 pl-3 sm:pl-5"><BalanceMetric label="Total Balance" value={wallet ? wallet.total + " Demo USDT" : fallback}/></div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs font-medium text-blue-800"><ShieldCheck size={15} className="shrink-0"/>Virtual funds only · Non-withdrawable</div>
        <p className="mt-1 text-xs text-slate-500">Amounts rounded to two decimals for display only.</p>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    </section>;
}

function TransactionRow({ transaction }: { transaction: WalletTransaction }) {
    const Icon = ICONS[transaction.type];
    return <li className="flex flex-wrap items-center gap-3 py-3 sm:gap-4 sm:py-3.5">
        <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${TONES[transaction.tone]}`}><Icon size={18}/></div>
        <div className="min-w-0 flex-1 basis-36">
            <p className="text-sm font-bold text-[#081C2C]">{transaction.label}</p>
            <p className="mt-0.5 break-words text-xs text-slate-600">{transaction.title}</p>
            <p className="mt-0.5 text-xs text-slate-500">{transaction.date}</p>
        </div>
        <div className="min-w-0 basis-full pl-[52px] sm:basis-auto sm:pl-0 sm:text-right">
            <p className={`break-words text-sm font-bold tabular-nums ${AMOUNT_TONES[transaction.tone]}`}>{transaction.amount} Demo USDT</p>
            {transaction.detail ? <p className="mt-0.5 text-xs text-slate-500">{transaction.detail}</p> :
                transaction.reservedChange && <p className="mt-0.5 break-words text-xs text-slate-500">Reserved {transaction.reservedChange} Demo USDT</p>}
        </div>
    </li>;
}

export default function PracticeWalletPage() {
    const [wallet, setWallet] = useState<Wallet | null>(null);
    const [history, setHistory] = useState<WalletHistory | null>(null);
    const historyRef = useRef<WalletHistory | null>(null);
    const pending = useRef<symbol | null>(null);
    const [filter, setFilter] = useState<WalletFilter>("ALL");
    const [walletError, setWalletError] = useState("");
    const [historyError, setHistoryError] = useState("");
    const [moreError, setMoreError] = useState("");
    const [refreshing, setRefreshing] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);

    const refresh = useCallback(async (force = false) => {
        if (pending.current !== null && !force) return;
        const request = Symbol("practice-wallet-refresh");
        pending.current = request;
        setRefreshing(true);
        setLoadingMore(false);
        setMoreError("");
        const result = await loadPracticeWalletSnapshot(
            () => practiceApi.getWallet(),
            (page, size) => practiceApi.getWalletTransactions(page, size),
        );
        if (pending.current !== request) return;
        if (result.wallet.status === "fulfilled") {
            setWallet(result.wallet.value);
            setWalletError("");
        } else {
            setWallet(null);
            setWalletError(message(result.wallet.reason, "Unable to load your Practice wallet."));
        }
        if (result.history.status === "fulfilled") {
            const next = refreshWalletHistory(historyRef.current, result.history.value);
            historyRef.current = next;
            setHistory(next);
            setHistoryError("");
        } else {
            historyRef.current = null;
            setHistory(null);
            setHistoryError(message(result.history.reason, "Unable to load your Practice transactions."));
        }
        pending.current = null;
        setRefreshing(false);
    }, []);

    const loadMore = useCallback(async () => {
        const previous = historyRef.current;
        if (pending.current !== null || !previous || !canLoadMore(previous)) return;
        const request = Symbol("practice-wallet-more");
        pending.current = request;
        setLoadingMore(true);
        setMoreError("");
        try {
            const raw = await practiceApi.getWalletTransactions(previous.page + 1, previous.pageSize);
            const page = presentWalletPage(raw, previous.page + 1, previous.pageSize);
            const next = appendWalletPage(previous, page);
            if (pending.current !== request) return;
            historyRef.current = next;
            setHistory(next);
        } catch (error) {
            if (pending.current === request) setMoreError(message(error, "Unable to load older transactions."));
        } finally {
            if (pending.current === request) {
                pending.current = null;
                setLoadingMore(false);
            }
        }
    }, []);

    useEffect(() => {
        const initial = window.setTimeout(() => { void refresh(); }, 0);
        const visible = () => { if (document.visibilityState === "visible") void refresh(); };
        const updated = () => { void refresh(true); };
        const interval = window.setInterval(visible, 15000);
        window.addEventListener("focus", visible);
        window.addEventListener("practice-wallet-updated", updated);
        document.addEventListener("visibilitychange", visible);
        return () => {
            pending.current = null;
            window.clearTimeout(initial);
            window.clearInterval(interval);
            window.removeEventListener("focus", visible);
            window.removeEventListener("practice-wallet-updated", updated);
            document.removeEventListener("visibilitychange", visible);
        };
    }, [refresh]);

    const visibleRows = filterWalletTransactions(history, filter);
    const more = canLoadMore(history);
    const complete = history !== null && history.transactions.length === history.total;
    const busy = refreshing || loadingMore;

    return <main className="min-h-[70vh] min-w-0 bg-[#F5F7FA] px-3 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">Practice Wallet</h1>
                    <p className="mt-1 text-sm text-slate-500">Your Demo USDT balance and contest transactions.</p>
                </div>
                <button type="button" disabled={busy} onClick={() => void refresh(true)}
                    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                    <RefreshCw size={16} className={refreshing ? "motion-safe:animate-spin" : ""}/>Refresh
                </button>
            </header>

            <WalletSummary wallet={wallet} error={walletError}/>

            <section aria-label="Transaction history" className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="flex items-center gap-2 font-bold text-[#081C2C]"><History size={19} className="text-slate-600"/>Transaction History</h2>
                    {history && <p className="text-xs font-medium text-slate-500" aria-live="polite">{history.transactions.length} of {history.total} transactions loaded</p>}
                </div>
                <div role="group" aria-label="Filter wallet transactions" className="mt-4 grid grid-cols-4 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
                    {WALLET_FILTERS.map((value) => <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}
                        className={`min-h-10 min-w-0 rounded-lg px-1 py-2 text-xs font-semibold sm:text-sm ${filter === value ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-white"}`}>{FILTER_LABEL[value]}</button>)}
                </div>
                {history !== null && filter !== "ALL" && <p className="mt-3 text-xs text-slate-500">
                    {visibleRows?.length ?? 0} matching transactions{complete ? "" : " in loaded history"}
                </p>}

                {historyError ? <div role="alert" className="mt-4 flex gap-2 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                    <CircleAlert size={18} className="shrink-0"/><div>{historyError}<button type="button" onClick={() => void refresh(true)} className="mt-2 block font-bold underline">Try again</button></div>
                </div> : visibleRows === null ? <div role="status" className="py-10 text-center text-sm text-slate-500"><LoaderCircle className="mx-auto mb-3 animate-spin text-blue-600"/>Loading your wallet activity…</div>
                    : visibleRows.length === 0 ? <div className="py-8 text-center">
                        <History className="mx-auto mb-2 text-slate-400" size={30}/>
                        <p className="font-bold text-[#081C2C]">{complete ? "No matching transactions" : "No matches in loaded history"}</p>
                        <p className="mt-1 text-sm text-slate-500">{complete ? (filter === "ALL" ? "Your Practice wallet activity will appear here." : "Try a different filter.") : "Load more transactions to check older activity."}</p>
                    </div> : <ul className="mt-2 divide-y divide-slate-100">{visibleRows.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction}/>)}</ul>}

                {moreError && <div role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{moreError} <button type="button" onClick={() => void refresh(true)} className="font-bold underline">Refresh history</button></div>}
                {more && <div className="mt-3 flex justify-center border-t border-slate-100 pt-4">
                    <button type="button" disabled={busy} onClick={() => void loadMore()}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-2 text-sm font-bold text-blue-700 hover:bg-blue-50 disabled:opacity-60">
                        {loadingMore ? <LoaderCircle size={16} className="animate-spin"/> : <ChevronDown size={16}/>}
                        {loadingMore ? "Loading…" : "Load More Transactions"}
                    </button>
                </div>}
                {history && !more && !complete && <p className="mt-3 text-xs text-slate-500">History display limit reached. Older records are not loaded.</p>}
            </section>
        </div>
    </main>;
}
