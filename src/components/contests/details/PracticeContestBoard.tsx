"use client";

import { useEffect, useState } from "react";
import { Medal, RefreshCw, ShieldCheck, Trophy } from "lucide-react";
import { restoreAuthSession } from "@/lib/auth-session";
import { formatWalletDisplayAmount } from "@/components/wallet/practice-wallet-presentation";
import { presentPracticeBoard, type PracticeBoard } from "./practice-board-presentation";

export default function PracticeContestBoard({ publicId, status }: { publicId: string; status: string }) {
    const [result, setResult] = useState<{ board: PracticeBoard | null; error: string } | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    useEffect(() => {
        let stopped = false;
        let pending = false;
        let controller: AbortController | null = null;
        const load = async () => {
            if (pending || stopped || document.visibilityState !== "visible") return;
            pending = true;
            const request = new AbortController();
            controller = request;
            const timer = window.setTimeout(() => request.abort(), 30000);
            try {
                const url = `/api/dashboard/contests/${encodeURIComponent(publicId)}/board`;
                const options: RequestInit = { cache: "no-store", credentials: "same-origin", signal: request.signal };
                let response = await fetch(url, options);
                if (response.status === 401 && !stopped && await restoreAuthSession()) response = await fetch(url, options);
                const payload = await response.json();
                if (!response.ok || payload?.success !== true) throw new Error("Board unavailable");
                const board = presentPracticeBoard(payload.data, publicId, status);
                if (!stopped) setResult({ board, error: "" });
            } catch {
                if (!stopped) setResult({ board: null, error: "Participant board unavailable. Try refreshing." });
            } finally {
                pending = false;
                window.clearTimeout(timer);
            }
        };
        void load();
        const timer = status === "LIVE" ? window.setInterval(() => void load(), 15000) : null;
        const visibility = () => { if (document.visibilityState === "visible") void load(); };
        document.addEventListener("visibilitychange", visibility);
        return () => {
            stopped = true;
            controller?.abort();
            if (timer !== null) window.clearInterval(timer);
            document.removeEventListener("visibilitychange", visibility);
        };
    }, [publicId, status, refreshKey]);
    const board = result?.board;
    const final = board?.state === "final";
    return <section className="space-y-4 rounded-xl border border-slate-200 p-4">
        <div className="flex items-start justify-between gap-3">
            <div>
                <h3 className="font-bold text-slate-900">{status === "SETTLED" ? "Final Rankings" : "Contest Participants"}</h3>
                <p className="mt-1 text-xs text-slate-500">{status === "SETTLED" ? "Verified settlement results" : "Provisional rankings · Not final results"}</p>
            </div>
            <button type="button" onClick={() => setRefreshKey(key => key + 1)} aria-label="Refresh contest board" className="flex min-h-10 min-w-10 items-center justify-center rounded-lg border border-slate-200 text-emerald-700 hover:bg-emerald-50">
                <RefreshCw size={18}/>
            </button>
        </div>
        {!result ? <p role="status" className="text-sm text-slate-500">Loading participant board…</p> : result.error ?
            <p role="status" className="text-sm text-amber-700">{result.error}</p> : board?.state === "hidden" ?
            <p className="text-sm text-slate-500">Rankings are not available yet.</p> : board && <>
            {board.reference ? <div className="space-y-1 rounded-xl bg-emerald-50 p-4">
                <p className="text-xs text-emerald-700">{final ? "Final Market Value" : "Reference Market Value"}</p>
                <p className="break-all text-2xl font-bold tabular-nums text-emerald-800">{board.reference}</p>
                <p className="text-xs text-slate-600">{board.referenceLabel}</p>
            </div> : <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-500">Waiting for a recent market observation. Rankings are unavailable.</p>}
            {board.podium.length > 0 && <div className="flex items-end justify-center gap-2">
                {board.podium.map(entry => {
                    const Icon = entry.rank === 1 ? Trophy : Medal;
                    return <div key={entry.id} className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-xl p-3 text-center ${entry.rank === 1 ? "min-h-32 bg-amber-50 text-amber-800" : entry.rank === 2 ? "min-h-24 bg-slate-100 text-slate-700" : "min-h-24 bg-orange-50 text-orange-800"}`}>
                        <Icon size={25}/><span className="text-lg font-bold">#{entry.rank}</span><span className="break-words text-sm font-semibold">{entry.name}{entry.isCurrentUser ? " (You)" : ""}</span>
                    </div>;
                })}
            </div>}
            {board.entries.length > 0 ? <div>
                <p className="mb-2 text-xs text-slate-500">{board.entries.length} of {board.total} participants{board.entries.length < (board.total ?? 0) ? " · Top rankings and your entry" : ""}</p>
                <ul className="divide-y divide-slate-100">
                {board.entries.map(entry => <li key={entry.id} className={`flex items-start gap-3 rounded-lg px-2 py-3 ${entry.isCurrentUser ? "bg-emerald-50" : ""}`}>
                    <div className="min-w-10 rounded-md bg-slate-100 px-2 py-2 text-center text-sm font-bold text-slate-700">{entry.rank === null ? "—" : "#" + entry.rank}</div>
                    <div className="min-w-0 flex-1">
                        <p className="break-words font-semibold text-slate-900">{entry.name}{entry.isCurrentUser ? " (You)" : ""}</p>
                        <p className="break-words text-xs text-slate-500">Prediction: {entry.prediction}</p>
                        {entry.accuracy && <p className="text-xs text-slate-500">Accuracy: {entry.accuracy}</p>}
                    </div>
                    {final && <div className="min-w-0 max-w-[40%] text-right">
                        <p className={`break-words font-bold tabular-nums ${entry.status === "WON" ? "text-emerald-700" : "text-slate-700"}`}>{formatWalletDisplayAmount(entry.reward)}</p>
                        <p className="text-xs text-slate-500">Demo USDT</p>
                        <p className="text-xs text-slate-500">{entry.status === "WON" ? "Won" : entry.eligibility === false ? "Not qualified" : "No reward"}</p>
                    </div>}
                </li>)}
                </ul>
            </div> : <p className="text-sm text-slate-500">No participant entries available.</p>}
        </>}
        <div className="flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={15} className="shrink-0"/> Participant names are masked. Practice funds only.</div>
    </section>;
}
