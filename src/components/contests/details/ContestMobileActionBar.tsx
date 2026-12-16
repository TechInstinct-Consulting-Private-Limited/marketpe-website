"use client";

import Link from "next/link";

import {
    ArrowRight,
    CheckCircle2,
    Trophy,
    type LucideIcon,
} from "lucide-react";

import { routes } from "@/config/routes";

import type {
    ContestDetailsData,
} from "./contest-details.types";

interface ContestMobileActionBarProps {
    contest: ContestDetailsData;

    action: {
        label: string;
        icon: LucideIcon;
        style: string;
        disabled: boolean;
    };

    onAction?: () => void;
}

const formatAmount = (
    value: string | null,
    maximumFractionDigits = 2,
) => {
    if (
        value === null ||
        !Number.isFinite(Number(value))
    ) {
        return "Unavailable";
    }

    return new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits,
    }).format(Number(value));
};

export default function ContestMobileActionBar({
    contest,
    action,
    onAction,
}: ContestMobileActionBarProps) {
    const entry = contest.participation ?? null;

    const hasJoined = entry !== null;

    const showMyContests =
        hasJoined &&
        contest.mode === "practice" &&
        contest.status !== "CANCELLED" &&
        contest.status !== "SETTLED";

    const ActionIcon = action.icon;

    return (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] backdrop-blur-md lg:hidden">

            <div className="mx-auto flex w-full max-w-lg items-center gap-3 px-4 pt-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))]">

                {/* Entry Information */}

                <div className="min-w-0 flex-1">

                    {hasJoined ? (
                        <>
                            <div className="flex items-center gap-1 text-[10px] font-semibold text-[#00865D]">

                                <CheckCircle2 size={13} />

                                Entry: {entry.status}

                            </div>

                            <p className="mt-0.5 break-all text-lg font-bold leading-tight tabular-nums text-[#00865D]">

                                {formatAmount(
                                    entry.predictionValue,
                                    4,
                                )}

                            </p>

                            <p className="mt-0.5 text-[10px] text-slate-500">
                                Your Prediction
                            </p>
                        </>
                    ) : (
                        <>
                            <p className="text-[10px] font-medium text-slate-500">
                                Entry Fee
                            </p>

                            <p className="mt-0.5 break-all text-xl font-bold leading-tight tabular-nums text-[#081C2C]">

                                {formatAmount(contest.entryFee)}

                            </p>

                            <p className="mt-0.5 text-[10px] text-slate-500">
                                {contest.currency}
                            </p>
                        </>
                    )}

                </div>

                {/* Dynamic Action */}

                <div className="min-w-0 flex-[1.7]">

                    {showMyContests ? (

                        <Link
                            href={routes.myContests}
                            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#00865D] px-3 py-3 text-center text-xs font-semibold text-white transition-colors hover:bg-[#006F4D] sm:text-sm"
                        >

                            <Trophy
                                size={18}
                                className="shrink-0"
                            />

                            My Contests

                            <ArrowRight
                                size={15}
                                className="shrink-0"
                            />

                        </Link>

                    ) : (

                        <button
                            type="button"
                            disabled={action.disabled}
                            onClick={onAction}
                            className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-3 py-3 text-center text-xs font-semibold transition-colors disabled:cursor-not-allowed sm:text-sm ${action.style}`}
                        >

                            <ActionIcon
                                size={18}
                                className="shrink-0"
                            />

                            <span>
                                {action.label}
                            </span>

                            {!action.disabled && (
                                <ArrowRight
                                    size={15}
                                    className="shrink-0"
                                />
                            )}

                        </button>

                    )}

                </div>

            </div>

        </div>
    );
}