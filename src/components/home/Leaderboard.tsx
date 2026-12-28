"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Award, LoaderCircle, Medal, RefreshCw, ShieldCheck, Trophy } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getGlobalLeaderboard } from "@/lib/global-leaderboard-api";
import {
    LEADERBOARD_PERIODS, formatLeaderboardReward, leaderboardPodium,
    type LeaderboardData, type LeaderboardPeriod, type LeaderboardPlayer,
} from "@/lib/global-leaderboard-presentation";

// Static Tailwind utilities use the same styling pipeline as the rest of MarketPe.
const styles = {
    leaderboard: "grid w-full scroll-mt-24 gap-3.5 text-[#102B36]",
    header: "flex flex-wrap items-center justify-between gap-4",
    headingGroup: "flex min-w-0 items-center gap-3",
    headingIcon: "grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-emerald-100 bg-[#E8F6F0] text-[#087B5B]",
    heading: "text-xl font-extrabold tracking-tight sm:text-2xl",
    subtitle: "mt-1 text-xs text-slate-500",
    controls: "flex w-full min-w-0 flex-wrap items-center gap-2 sm:w-auto",
    periods: "flex w-full min-w-0 items-center gap-0.5 rounded-xl border border-slate-200 bg-[#EAF0F2] p-1 sm:w-auto",
    periodButton: "flex-1 cursor-pointer whitespace-nowrap rounded-lg px-2 py-2.5 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-emerald-700 sm:px-3",
    activePeriod: "bg-white text-[#087B5B] shadow-sm",
    inactivePeriod: "text-slate-600 hover:bg-white/60",
    marketControls: "flex w-full min-w-0 items-center gap-1.5 sm:w-auto",
    marketSelect: "h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 sm:max-w-[220px]",
    refresh: "grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl border border-slate-200 bg-white text-[#087B5B] hover:bg-emerald-50 disabled:cursor-default disabled:opacity-40",
    myRank: "grid overflow-hidden rounded-2xl border border-[#CBDED9] bg-white shadow-sm lg:grid-cols-[minmax(150px,1fr)_minmax(0,4fr)]",
    rankIdentity: "flex items-center gap-3 bg-[#E5F5EE] px-4 py-3 lg:px-5",
    rankSeal: "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#C9E9DC] bg-white text-[#087B5B]",
    rankLabel: "mb-1 text-xs font-semibold text-[#466C5E]",
    myRankNumber: "block break-all text-3xl font-extrabold leading-none tracking-tight text-[#086445] tabular-nums",
    noRank: "text-sm font-bold text-[#086445]",
    myMetrics: "grid grid-cols-3 items-center gap-3 px-4 py-3 sm:grid-cols-5 lg:gap-4 lg:px-5",
    metric: "flex min-w-0 flex-col gap-1",
    metricLabel: "text-[11px] leading-tight text-slate-500",
    metricValue: "break-words text-base font-bold leading-tight tracking-tight tabular-nums lg:text-lg",
    metricCompact: "break-words text-[13px] font-bold leading-tight tracking-tight tabular-nums",
    positive: "text-[#087B5B]",
    normal: "text-[#102B36]",
    notRankedMessage: "self-center px-4 py-4 text-sm text-slate-500 lg:px-5",
    boardGrid: "grid min-w-0 grid-cols-1 items-start gap-3.5",
    withPodium: "xl:grid-cols-[minmax(275px,0.85fr)_minmax(0,2.15fr)]",
    podiumPanel: "min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
    rankingsPanel: "min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
    panelHeader: "flex flex-wrap items-center justify-between gap-2 px-4 py-4 sm:px-5",
    panelTitle: "text-[15px] font-bold tracking-tight",
    goldIcon: "text-[#B07824]",
    podiumStage: "mx-auto grid w-full max-w-[480px] items-end gap-1.5 px-3 pb-4 pt-1.5 xl:max-w-none",
    podiumPlayer: "flex min-w-0 flex-col items-center justify-end text-center",
    podiumDetails: "flex w-full flex-col items-center gap-1 px-0.5 pb-2.5 pt-2",
    podiumMedal: "grid h-11 w-11 place-items-center rounded-full border",
    championMedal: "grid h-[52px] w-[52px] place-items-center rounded-full border ring-4 ring-[#FFF9ED]",
    podiumName: "max-w-full truncate text-xs font-bold text-[#102B36]",
    podiumYou: "text-[10px] font-bold text-[#087B5B]",
    podiumWins: "text-lg font-extrabold leading-none tracking-tight text-[#102B36] tabular-nums",
    podiumWinsLabel: "text-[10px] font-semibold tracking-normal text-slate-500",
    podiumAccuracy: "text-[11px] text-slate-500 tabular-nums",
    podiumStand: "grid w-full place-items-center rounded-t-lg rounded-b-sm border border-b-[3px] font-extrabold tracking-tight",
    playerCount: "whitespace-nowrap text-xs text-slate-500",
    desktopTable: "hidden overflow-x-auto lg:block",
    table: "w-full border-collapse text-left text-[13px] tabular-nums",
    tableHeader: "border-y border-slate-100 bg-[#F1F5F6] text-[11px] font-semibold leading-tight text-slate-500",
    th: "whitespace-nowrap px-2 py-3 text-right",
    td: "whitespace-nowrap px-2 py-3 text-right",
    rankCell: "whitespace-nowrap py-3 pl-4 pr-2 text-left",
    nameCell: "whitespace-nowrap px-2 py-3 text-left",
    finalCell: "whitespace-nowrap py-3 pl-2 pr-4 text-right",
    currentRow: "bg-[#EDF8F3]",
    regularRow: "hover:bg-slate-50",
    rankBadge: "inline-flex min-h-8 min-w-9 items-center justify-center rounded-lg border px-1.5 text-xs font-extrabold",
    playerName: "flex flex-wrap items-center gap-1.5 break-words text-[13px] font-bold text-[#102B36]",
    you: "rounded bg-[#D7EFE3] px-1.5 py-0.5 text-[10px] font-bold text-[#087B5B]",
    losses: "mt-0.5 block text-[11px] text-slate-500",
    winsCell: "text-right font-extrabold text-[#087B5B]",
    accuracyCell: "text-right font-bold text-[#102B36]",
    rewardCell: "font-extrabold text-[#087B5B]",
    fullLink: "flex justify-end border-t border-slate-100 px-4 py-3",
    link: "inline-flex items-center gap-1 text-xs font-bold text-[#087B5B] hover:underline",
    mobileRows: "lg:hidden",
    mobileRankRow: "border-t border-slate-100 px-3 py-2.5",
    mobileRowTop: "flex items-center gap-2.5",
    mobilePlayer: "min-w-0 flex-1",
    mobileWins: "flex flex-col gap-0.5 text-right text-[10px] text-slate-500",
    mobileMetrics: "mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.45fr)] gap-2 border-t border-slate-100 pt-2",
    emptyState: "flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-center text-xs text-slate-500",
    emptyTitle: "text-sm font-bold text-[#102B36]",
    emptyIcon: "grid h-11 w-11 place-items-center rounded-full bg-slate-100 text-slate-400",
    action: "mt-1 cursor-pointer rounded-lg border border-emerald-100 bg-[#E8F6F0] px-4 py-2.5 text-xs font-bold text-[#087B5B] hover:bg-emerald-100",
    spinner: "animate-spin text-[#087B5B] motion-reduce:animate-none",
    footer: "flex flex-wrap items-center justify-center gap-1.5 text-center text-[11px] text-slate-500 sm:justify-end",
} as const;

function rankTone(rank: number) {
    return rank === 1 ? "border-[#ECD8AC] bg-[#FFF6DF] text-[#A15E0A]"
        : rank === 2 ? "border-[#D9E2EB] bg-[#EDF2F6] text-[#526578]"
        : rank === 3 ? "border-[#EED6C6] bg-[#FFF0E8] text-[#9E5935]"
        : "border-slate-200 bg-slate-100 text-slate-600";
}
const allMarkets = { code: "ALL", name: "All Markets" };
type RequestResult = {
    key: string; period: LeaderboardPeriod; data: LeaderboardData | null; error: string;
};

function Metric({ label, value, positive = false, compact = false }: { label: string; value: string; positive?: boolean; compact?: boolean }) {
    return <div className={styles.metric}>
        <span className={styles.metricLabel}>{label}</span>
        <strong className={`${compact ? styles.metricCompact : styles.metricValue} ${positive ? styles.positive : styles.normal}`}>{value}</strong>
    </div>;
}

function MyRank({ player }: { player: LeaderboardPlayer | null }) {
    return (
        <div className={styles.myRank}>
            <div className={styles.rankIdentity}>
                <span className={styles.rankSeal}><Award size={21} aria-hidden="true" /></span>
                <div>
                    <p className={styles.rankLabel}>My rank</p>
                    {player
                        ? <strong className={styles.myRankNumber}>#{player.rank}</strong>
                        : <span className={styles.noRank}>Not ranked yet</span>}
                </div>
            </div>
            {player ? (
                <div className={styles.myMetrics}>
                    <Metric label="Played" value={String(player.played)} />
                    <Metric label="Wins" value={String(player.wins)} positive />
                    <Metric label="Accuracy" value={player.accuracy + "%"} />
                    <Metric label="Win rate" value={player.winRate + "%"} />
                    <Metric label="Rewards · Demo USDT" value={formatLeaderboardReward(player.totalReward)} positive />
                </div>
            ) : <p className={styles.notRankedMessage}>No settled results for this period and market.</p>}
        </div>
    );
}

function Podium({ players }: { players: LeaderboardPlayer[] }) {
    const podium = leaderboardPodium(players);
    if (!podium.length) return null;
    return (
        <aside className={styles.podiumPanel} aria-label="Top players">
            <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>Top players</h3>
                <Trophy size={18} aria-hidden="true" className={styles.goldIcon} />
            </div>
            <div className={`${styles.podiumStage} ${podium.length === 3 ? "grid-cols-3" : podium.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
                {podium.map(player => (
                    <div key={player.position} className={styles.podiumPlayer}>
                        <div className={styles.podiumDetails}>
                            <div className={`${player.rank === 1 ? styles.championMedal : styles.podiumMedal} ${rankTone(player.rank)}`}>
                                {player.rank === 1 ? <Trophy size={25} aria-hidden="true" /> : <Medal size={22} aria-hidden="true" />}
                            </div>
                            <strong className={styles.podiumName} title={player.name}>{player.name}</strong>
                            {player.isCurrentUser && <span className={styles.podiumYou}>You</span>}
                            <strong className={styles.podiumWins}>{player.wins} <span className={styles.podiumWinsLabel}>{player.wins === 1 ? "win" : "wins"}</span></strong>
                            <span className={styles.podiumAccuracy}>{player.accuracy}%</span>
                        </div>
                        <div className={`${styles.podiumStand} ${rankTone(player.rank)} ${player.rank === 1 ? "min-h-16 text-2xl" : player.rank === 3 ? "min-h-8 text-lg" : "min-h-[42px] text-lg"}`} aria-label={`Rank ${player.rank}`}>#{player.rank}</div>
                    </div>
                ))}
            </div>
        </aside>
    );
}

function Rankings({ entries, total, compact }: { entries: LeaderboardPlayer[]; total: number; compact: boolean }) {
    const shown = compact ? entries.slice(0, 5) : entries;
    return (
        <div className={styles.rankingsPanel}>
            <div className={styles.panelHeader}>
                <h3 className={styles.panelTitle}>{compact ? "Top rankings" : "All rankings"}</h3>
                <span className={styles.playerCount}>{shown.length} of {total} players</span>
            </div>
            <div className={styles.desktopTable}>
                <table className={styles.table}>
                    <thead className={styles.tableHeader}>
                        <tr>
                            <th scope="col" className={styles.rankCell}>Rank</th>
                            <th scope="col" className={styles.nameCell}>Player</th>
                            <th scope="col" className={styles.th}>Played</th>
                            <th scope="col" className={styles.th}>Wins</th>
                            <th scope="col" className={styles.th}>Accuracy</th>
                            <th scope="col" className={styles.th}>Win rate</th>
                            <th scope="col" className={styles.finalCell}>Rewards <span className="block text-[10px] font-normal">Demo USDT</span></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-600">
                        {shown.map(player => (
                            <tr key={player.position} className={player.isCurrentUser ? styles.currentRow : styles.regularRow}>
                                <td className={`${styles.rankCell} ${player.isCurrentUser ? "shadow-[inset_3px_0_#10916B]" : ""}`}><span className={`${styles.rankBadge} ${rankTone(player.rank)}`}>#{player.rank}</span></td>
                                <td className={styles.nameCell}><div className={styles.playerName}>{player.name}{player.isCurrentUser && <span className={styles.you}>You</span>}</div>
                                    <span className={styles.losses}>{player.losses} lost</span></td>
                                <td className={styles.td}>{player.played}</td>
                                <td className={`${styles.td} ${styles.winsCell}`}>{player.wins}</td>
                                <td className={`${styles.td} ${styles.accuracyCell}`}>{player.accuracy}%</td>
                                <td className={styles.td}>{player.winRate}%</td>
                                <td className={`${styles.finalCell} ${styles.rewardCell}`}>{formatLeaderboardReward(player.totalReward)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <div className={styles.mobileRows}>
                {shown.map(player => (
                    <div key={player.position} className={`${styles.mobileRankRow} ${player.isCurrentUser ? styles.currentRow : ""}`}>
                        <div className={styles.mobileRowTop}>
                            <span className={`${styles.rankBadge} ${rankTone(player.rank)}`}>#{player.rank}</span>
                            <div className={styles.mobilePlayer}>
                                <div className={styles.playerName}>{player.name}{player.isCurrentUser && <span className={styles.you}>You</span>}</div>
                                <span className={styles.losses}>{player.played} played · {player.losses} lost</span>
                            </div>
                            <div className={styles.mobileWins}><strong className="text-lg font-extrabold leading-none text-[#087B5B] tabular-nums">{player.wins}</strong><span>Wins</span></div>
                        </div>
                        <div className={styles.mobileMetrics}>
                            <Metric label="Accuracy" value={player.accuracy + "%"} compact />
                            <Metric label="Win rate" value={player.winRate + "%"} compact />
                            <Metric label="Rewards · Demo USDT" value={formatLeaderboardReward(player.totalReward)} positive compact />
                        </div>
                    </div>
                ))}
            </div>
            {compact && <div className={styles.fullLink}>
                <Link href="/leaderboard" className={styles.link}>View full leaderboard <ArrowUpRight size={15} aria-hidden="true" /></Link>
            </div>}
        </div>
    );
}

export default function Leaderboard({ compact = true }: { compact?: boolean }) {
    const { isAuthenticated, isLoading: authLoading, user } = useAuth();
    const [period, setPeriod] = useState<LeaderboardPeriod>("WEEKLY");
    const [instrument, setInstrument] = useState("ALL");
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState<RequestResult | null>(null);
    // Include the current local session identity only in the UI request key.
    // The API receives just the two filters and obtains identity server-side.
    const key = JSON.stringify([period, instrument, revision, isAuthenticated, user?.id ?? null]);

    useEffect(() => {
        if (authLoading) return;
        const controller = new AbortController();
        let active = true;
        void getGlobalLeaderboard({ period, instrument }, isAuthenticated, controller.signal).then(data => {
            if (active) setResult({ key, period, data, error: "" });
        }).catch(error => {
            if (active && !controller.signal.aborted) setResult({
                key, period, data: null,
                error: error instanceof Error && error.message === "Your session has expired. Please sign in again."
                    ? error.message : "Could not load rankings. Please try again.",
            });
        });
        return () => { active = false; controller.abort(); };
    }, [authLoading, isAuthenticated, period, instrument, key]);

    const loading = authLoading || result?.key !== key;
    const data = loading ? null : result?.data;
    const error = loading ? "" : result?.error;
    const instruments = [allMarkets, ...(result?.period === period ? result.data?.instruments ?? [] : [])];
    if (!instruments.some(item => item.code === instrument)) instruments.push({ code: instrument, name: instrument });
    const changePeriod = (next: LeaderboardPeriod) => {
        if (next !== period) { setPeriod(next); setInstrument("ALL"); }
    };
    const reload = () => setRevision(value => value + 1);
    const hasPodium = data ? leaderboardPodium(data.entries).length > 0 : false;

    return (
        <section id="leaderboard" aria-labelledby="leaderboard-heading" className={styles.leaderboard}>
            <div className={styles.header}>
                <div className={styles.headingGroup}>
                    <div className={styles.headingIcon}><Trophy size={23} aria-hidden="true" /></div>
                    <div>
                        {compact
                            ? <h2 id="leaderboard-heading" className={styles.heading}>Global Leaderboard</h2>
                            : <h1 id="leaderboard-heading" className={styles.heading}>Global Leaderboard</h1>}
                        <p className={styles.subtitle}>Total wins first, accuracy breaks ties.</p>
                    </div>
                </div>
                <div className={styles.controls}>
                    <div role="group" aria-label="Leaderboard period" className={styles.periods}>
                        {LEADERBOARD_PERIODS.map(item => <button key={item.value} type="button" aria-pressed={period === item.value}
                            onClick={() => changePeriod(item.value)}
                            className={`${styles.periodButton} ${period === item.value ? styles.activePeriod : styles.inactivePeriod}`}>{item.label}</button>)}
                    </div>
                    <div className={styles.marketControls}>
                        <select aria-label="Market instrument" value={instrument} onChange={event => setInstrument(event.target.value)} className={styles.marketSelect}>
                            {instruments.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
                        </select>
                        <button type="button" onClick={reload} aria-label="Refresh rankings" title="Refresh rankings" disabled={loading} className={styles.refresh}>
                            <RefreshCw size={18} aria-hidden="true" />
                        </button>
                    </div>
                </div>
            </div>
            {loading ? (
                <div role="status" className={styles.emptyState}>
                    <LoaderCircle size={26} className={styles.spinner} aria-hidden="true" /> <p>Loading rankings…</p>
                </div>
            ) : error ? (
                <div role="alert" className={styles.emptyState}>
                    <p className={styles.emptyTitle}>Rankings unavailable</p>
                    <p>{error}</p>
                    <button type="button" onClick={reload} className={styles.action}>Try again</button>
                </div>
            ) : data && <>
                {isAuthenticated && <MyRank player={data.currentUser} />}
                {data.entries.length === 0 ? (
                    <div className={styles.emptyState}>
                        <div className={styles.emptyIcon}><Trophy size={27} aria-hidden="true" /></div>
                        <p className={styles.emptyTitle}>No rankings yet</p>
                        <p>No eligible settled contests for these filters.</p>
                        {period !== "ALL_TIME" && <button type="button" onClick={() => changePeriod("ALL_TIME")} className={styles.action}>View All Time</button>}
                    </div>
                ) : (
                    <div className={`${styles.boardGrid} ${hasPodium ? styles.withPodium : ""}`}>
                        {hasPodium && <Podium players={data.entries} />}
                        <Rankings entries={data.entries} total={data.totalPlayers} compact={compact} />
                    </div>
                )}
                <p className={styles.footer}><ShieldCheck size={15} aria-hidden="true" className="shrink-0 text-[#087B5B]" /> Masked names · Settled Practice contests only · IST</p>
            </>}
        </section>
    );
}
