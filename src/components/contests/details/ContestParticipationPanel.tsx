"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { routes } from "@/config/routes";
import { formatContestAmount } from "@/lib/contest-presentation";

import ContestMobileActionBar from "./ContestMobileActionBar";

import {
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    LockKeyhole,
    Medal,
    ShieldCheck,
    Target,
    Ticket,
    Timer,
    Trophy,
    Users,
    Wallet,
    XCircle,
} from "lucide-react";

import type { ContestDetailsData } from "./contest-details.types";

interface ContestParticipationPanelProps {
    contest: ContestDetailsData;
    onJoin?: () => void;
    onViewResults?: () => void;
    showMobileActionBar?: boolean;
}

const formatAmount = (value: string) => formatContestAmount(value);

const formatPrediction = (value: string | null) =>
    value === null
        ? "Unavailable"
        : new Intl.NumberFormat("en-IN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 4,
          }).format(Number(value));

function formatJoinedAt(value: string) {
    const date = new Date(value);

    if (!Number.isFinite(date.getTime())) {
        return "Unavailable";
    }

    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(date);
}

function ContestCountdown({
    remaining,
    label,
}: {
    remaining: number | null;
    label: string;
}) {
    const seconds = remaining ?? 0;

    const units = [
        {
            label: "HRS",
            value: Math.floor(seconds / 3600),
        },
        {
            label: "MIN",
            value: Math.floor((seconds % 3600) / 60),
        },
        {
            label: "SEC",
            value: seconds % 60,
        },
    ];

    return (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

            <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-wide text-slate-500">

                <Timer size={16} />

                {label}

            </div>

            <div className="mt-3 flex items-center justify-center gap-2">

                {units.map((unit, index) => (
                    <div
                        key={unit.label}
                        className="flex min-w-0 items-center gap-2"
                    >
                        {index > 0 && (
                            <span className="text-xl font-bold text-slate-400">
                                :
                            </span>
                        )}

                        <div className="min-w-[48px] rounded-lg border border-slate-200 bg-white px-2 py-2 text-center sm:min-w-[65px] sm:px-3">

                            <div className="text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">

                                {remaining === null
                                    ? "--"
                                    : String(unit.value).padStart(2, "0")}

                            </div>

                            <div className="mt-0.5 text-[9px] font-semibold tracking-wider text-slate-500">
                                {unit.label}
                            </div>

                        </div>
                    </div>
                ))}

            </div>

        </div>
    );
}

export default function ContestParticipationPanel({
    contest,
    onJoin,
    onViewResults,
    showMobileActionBar = true,
}: ContestParticipationPanelProps) {
    const entry = contest.participation ?? null;

    const isDeclared =
        contest.status === "SETTLED" || contest.status === "CANCELLED";

    const isWinner = entry?.status === "WON";

    const hasJoined = entry !== null;

    const [now, setNow] = useState<number | null>(null);

    useEffect(() => {
        const update = () => setNow(Date.now());

        update();

        const interval = window.setInterval(update, 1000);

        return () => window.clearInterval(interval);
    }, []);

    const lockDeadline = Date.parse(contest.schedule.locksAt);

    const countdownDeadline = Date.parse(
        contest.status === "SOON"
            ? contest.schedule.opensAt
            : contest.schedule.locksAt,
    );

    const remaining =
        now !== null && Number.isFinite(countdownDeadline)
            ? Math.max(
                  0,
                  Math.ceil((countdownDeadline - now) / 1000),
              )
            : null;

    const deadlinePassed =
        now !== null &&
        Number.isFinite(lockDeadline) &&
        now >= lockDeadline;

    const progress =
        contest.capacity > 0
            ? Math.min(
                  100,
                  Math.max(
                      0,
                      (contest.players / contest.capacity) * 100,
                  ),
              )
            : 0;

    const remainingSpots = Math.max(
        0,
        contest.capacity - contest.players,
    );

    const availableBalance = Number(contest.wallet.available);
    const entryFee = Number(contest.entryFee);

    const sufficientBalance =
        Number.isFinite(availableBalance) &&
        Number.isFinite(entryFee) &&
        availableBalance >= entryFee;

    const canJoin =
        contest.mode === "practice" &&
        contest.status === "OPEN" &&
        !hasJoined &&
        now !== null &&
        Number.isFinite(lockDeadline) &&
        !deadlinePassed &&
        remainingSpots > 0 &&
        sufficientBalance &&
        Boolean(onJoin);

    const showCountdown =
        (contest.status === "OPEN" && !deadlinePassed) ||
        (contest.status === "SOON" &&
            (remaining === null || remaining > 0));

    function getAction() {
        if (contest.mode === "real") {
            return {
                label: "Real Mode Coming Soon",
                icon: LockKeyhole,
                style: "bg-slate-100 text-slate-500",
                disabled: true,
            };
        }

        if (contest.status === "CANCELLED") {
            return {
                label: "Contest Cancelled",
                icon: XCircle,
                style: "bg-rose-50 text-rose-600",
                disabled: true,
            };
        }

        if (contest.status === "SETTLED") {
            return {
                label: "View Results",
                icon: Trophy,
                style: "bg-violet-600 text-white hover:bg-violet-700",
                disabled: !onViewResults,
            };
        }

            if (contest.status === "LIVE") {
            return {
                label: "Contest In Progress",
                icon: Clock3,
                style: "bg-blue-50 text-blue-700",
                disabled: true,
            };
            }

            if (contest.status === "CLOSED") {
            return {
                label: "Awaiting Results",
                icon: Clock3,
                style: "bg-slate-100 text-slate-600",
                disabled: true,
            };
            }

            if (deadlinePassed) {
            return {
                label: "Prediction Locked",
                icon: LockKeyhole,
                style: "bg-blue-50 text-blue-700",
                disabled: true,
            };
            }

        if (hasJoined) {
            return {
                label: "Already Joined",
                icon: CheckCircle2,
                style: "border border-emerald-200 bg-emerald-50 text-[#00865D]",
                disabled: true,
            };
        }

        if (contest.status === "SOON") {
            return {
                label: remaining === 0
                    ? "Awaiting Contest Opening"
                    : "Entries Opening Soon",
                icon: CalendarClock,
                style: "bg-amber-50 text-amber-700",
                disabled: true,
            };
        }

        if (contest.status !== "OPEN") {
            return {
                label: "Contest Unavailable",
                icon: LockKeyhole,
                style: "bg-slate-100 text-slate-500",
                disabled: true,
            };
        }

        if (remainingSpots === 0) {
            return {
                label: "Contest Full",
                icon: Users,
                style: "bg-slate-100 text-slate-600",
                disabled: true,
            };
        }

        if (!sufficientBalance) {
            return {
                label: "Insufficient Balance",
                icon: Wallet,
                style: "bg-blue-50 text-blue-700",
                disabled: true,
            };
        }

        return {
            label: "Join Contest",
            icon: Target,
            style: "bg-[#00865D] text-white hover:bg-[#006F4D]",
            disabled: !canJoin,
        };
    }

    const action = getAction();
    const ActionIcon = action.icon;

    const handleAction = action.disabled
    ? undefined
    : contest.status === "SETTLED"
      ? onViewResults
      : canJoin
        ? onJoin
        : undefined;

    return (
        <section className="min-w-0 space-y-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

            {/* Prize Pool */}

            <div className="flex items-center gap-3">

                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                    <Trophy size={26} />
                </div>

                <div className="min-w-0">

                    <p className="text-[10px] font-semibold tracking-wider text-slate-500">
                        TOTAL PRIZE POOL
                    </p>

                    <div className="mt-1 flex flex-wrap items-baseline gap-1.5">

                        <span className="break-all text-3xl font-bold tracking-tight text-amber-600">
                            {formatAmount(contest.prizePool)}
                        </span>

                        <span className="text-xs font-medium text-slate-500">
                            {contest.currency}
                        </span>

                    </div>

                </div>

            </div>

            {/* Countdown */}

            {showCountdown && (
                <ContestCountdown
                    remaining={remaining}
                    label={
                        contest.status === "SOON"
                            ? "ENTRIES OPEN IN"
                            : hasJoined
                              ? "PREDICTION LOCKS IN"
                              : "ENTRIES CLOSE IN"
                    }
                />
            )}

            {/* Joined Contest State */}

            {entry && (

                <div className="space-y-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">

                    <div className="flex items-center gap-3">

                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[#00865D]">
                            <CheckCircle2 size={25} />
                        </div>

                        <div className="min-w-0">

                            <h3 className="text-sm font-bold text-[#00865D]">
                                {contest.status === "CANCELLED"
                                    ? "Contest Entry"
                                    : "Successfully Joined"}
                            </h3>

                            <p className="mt-1 text-xs text-emerald-700">
                                Entry status: {entry.status}
                            </p>

                        </div>

                    </div>

                    <div className="border-t border-emerald-200 pt-3">

                        <p className="text-[10px] font-semibold tracking-wider text-emerald-700">
                            YOUR PREDICTION
                        </p>

                        <p className="mt-1 break-all text-3xl font-bold tabular-nums text-[#00865D]">
                            {formatPrediction(entry.predictionValue)}
                        </p>

                        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-emerald-700">

                            <Clock3
                                size={13}
                                className="shrink-0"
                            />

                            Joined on {formatJoinedAt(entry.joinedAt)} IST

                        </div>

                    </div>

                </div>

            )}

            {entry && isDeclared && (
                <div className={`space-y-3 rounded-xl border p-4 ${
                    entry.status === "WON"
                        ? "border-amber-200 bg-amber-50"
                        : entry.status === "CANCELLED"
                          ? "border-blue-200 bg-blue-50"
                          : "border-rose-200 bg-rose-50"
                }`}>
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-bold text-slate-800">
                            {entry.status === "WON"
                                ? "Contest Result · You Won"
                                : entry.status === "CANCELLED"
                                  ? "Contest Cancelled · Entry Refunded"
                                  : "Contest Result · Not this time"}
                        </p>
                        {entry.rank !== null && (
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-700">
                                Rank #{entry.rank}
                            </span>
                        )}
                    </div>
                    {contest.settlement.value !== null && (
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                            <span className="text-slate-600">Verified value</span>
                            <span className="font-bold tabular-nums text-slate-900">
                                {formatPrediction(contest.settlement.value)}
                            </span>
                        </div>
                    )}
                    <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="text-slate-600">
                            {isWinner ? "Reward credited" : entry.status === "CANCELLED" ? "Entry refunded" : "Reward"}
                        </span>
                        <span className={`font-bold tabular-nums ${isWinner ? "text-emerald-700" : "text-slate-800"}`}>
                            {formatAmount(entry.status === "CANCELLED" ? contest.entryFee : entry.reward)} {contest.currency}
                        </span>
                    </div>
                    {contest.settlement.source && (
                        <p className="text-[11px] text-slate-600">
                            Verified source: {contest.settlement.source}
                        </p>
                    )}
                </div>
            )}

            {/* Entry Fee and Max Win */}

            <div className="grid grid-cols-2 gap-3">

                <div className="min-w-0 rounded-xl border border-slate-100 bg-slate-50 p-3">

                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                        <Ticket size={15} />
                        Entry Fee
                    </div>

                    <p className="mt-2 break-all text-xl font-bold tabular-nums text-slate-900">
                        {formatAmount(contest.entryFee)}
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                        {contest.currency}
                    </p>

                </div>

                <div className="min-w-0 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">

                    <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <Medal size={15} />
                        Max Win
                    </div>

                    <p className="mt-2 break-all text-xl font-bold tabular-nums text-[#00865D]">
                        {formatAmount(contest.maxWin)}
                    </p>

                    <p className="mt-1 text-[10px] text-emerald-700">
                        {contest.currency}
                    </p>

                </div>

            </div>

            {/* Participants */}

            <div className="space-y-2">

                <div className="flex items-center justify-between gap-2">

                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                        <Users size={17} />
                        Participants
                    </div>

                    <span className="text-sm font-bold tabular-nums text-slate-900">
                        {contest.players} / {contest.capacity}
                    </span>

                </div>

                <div
                    className="h-2 overflow-hidden rounded-full bg-slate-100"
                    role="progressbar"
                    aria-label="Contest capacity"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                >
                    <div
                        className="h-full rounded-full bg-[#00865D] transition-all"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                <p className="text-xs text-slate-500">
                    {remainingSpots} spots remaining
                </p>

            </div>

            {/* Practice Wallet */}

            {contest.mode === "practice" && (

                <div className="border-t border-slate-100 pt-5">

                    <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-blue-50 p-3">

                        <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                            <Wallet size={21} />
                        </div>

                        <div className="min-w-0">

                            <p className="text-[11px] font-medium text-blue-700">
                                Available Practice Balance
                            </p>

                            <div className="mt-1 flex flex-wrap items-baseline gap-1.5">

                                <span className="break-all text-xl font-bold text-blue-700">
                                    {formatAmount(contest.wallet.available)}
                                </span>

                                <span className="text-[10px] font-medium text-blue-600">
                                    {contest.currency}
                                </span>

                            </div>

                        </div>

                    </div>

                </div>

            )}

            {/* Dynamic Action Button */}

            <div className="hidden space-y-3 lg:block">

                <button
                    type="button"
                    disabled={action.disabled}
  onClick={handleAction}
                    className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00865D] disabled:cursor-not-allowed ${action.style}`}
                >

                    <ActionIcon size={19} />

                    {action.label}

                    {!action.disabled && (
                        <ArrowRight size={17} />
                    )}

                </button>

                {hasJoined && (

                    <Link
                        href={routes.myContests}
                        className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                    >
                        <Trophy size={17} />

                        View My Contests

                        <ArrowRight size={16} />

                    </Link>

                )}

            </div>

            {/* Disclaimer */}

            <div className="flex items-center justify-center gap-1.5 text-center text-[10px] font-medium text-slate-500">

                <ShieldCheck
                    size={15}
                    className="shrink-0 text-[#00865D]"
                />

                {contest.mode === "practice"
                    ? "Practice Mode · No real money involved"
                    : "Real Mode · Coming Soon"}

            </div>

            {showMobileActionBar && (
    <ContestMobileActionBar
        contest={contest}
        action={action}
        onAction={handleAction}
    />
)}

        </section>
    );
}
