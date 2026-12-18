import {
    LockKeyhole,
    Trophy,
    Users,
} from "lucide-react";

import type { ContestDetailsData } from "./contest-details.types";

interface ContestBoardProps {
    contest: ContestDetailsData;
}

const statusConfig = {
    SOON: {
        label: "Coming Soon",
        style: "bg-amber-50 text-amber-700",
    },
    OPEN: {
        label: "Entries Open",
        style: "bg-emerald-50 text-emerald-700",
    },
    LIVE: {
        label: "Live",
        style: "bg-blue-50 text-blue-700",
    },
    CLOSED: {
        label: "Awaiting Results",
        style: "bg-slate-100 text-slate-600",
    },
    SETTLED: {
        label: "Results Declared",
        style: "bg-violet-50 text-violet-700",
    },
    CANCELLED: {
        label: "Cancelled",
        style: "bg-rose-50 text-rose-700",
    },
    DRAFT: {
        label: "Not Published",
        style: "bg-slate-100 text-slate-600",
    },
};

const formatAmount = (value: string) =>
    new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value));

export default function ContestBoard({
    contest,
}: ContestBoardProps) {
    const status = statusConfig[contest.status];

    return (
        <div className="min-w-0 space-y-5">

            {/* Board Header */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <div>
                    <h3 className="text-base font-bold text-slate-900">
                        Contest Leaderboard
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                        Track contest participants and results
                    </p>
                </div>

                <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[10px] font-semibold ${status.style}`}
                >
                    <span className="size-1.5 rounded-full bg-current" />

                    {status.label}
                </span>

            </div>

            {/* Board Statistics */}

            <div className="grid grid-cols-2 gap-3">

                <div className="min-w-0 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:p-4">

                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <Users size={17} />
                        Participants
                    </div>

                    <p className="mt-2 text-xl font-bold tabular-nums text-slate-900 sm:text-2xl">
                        {contest.players}

                        <span className="text-sm font-medium text-slate-400">
                            {" / "}
                            {contest.capacity}
                        </span>
                    </p>

                    <p className="mt-1 text-[10px] text-slate-500">
                        Contest entries
                    </p>

                </div>

                <div className="min-w-0 rounded-xl border border-amber-100 bg-amber-50/60 p-3 sm:p-4">

                    <div className="flex items-center gap-2 text-xs font-medium text-amber-700">
                        <Trophy size={17} />
                        Prize Pool
                    </div>

                    <p className="mt-2 break-all text-xl font-bold tabular-nums text-amber-600 sm:text-2xl">
                        {formatAmount(contest.prizePool)}
                    </p>

                    <p className="mt-1 text-[10px] text-amber-700">
                        {contest.currency}
                    </p>

                </div>

            </div>

            {/* Leaderboard Table */}

            <div className="overflow-hidden rounded-xl border border-slate-200">

                <table className="w-full table-fixed text-left">

                    <thead className="border-b border-slate-200 bg-slate-50">

                        <tr className="text-[10px] font-semibold uppercase text-slate-500 sm:text-xs">

                            <th className="w-[15%] px-2 py-3 text-center">
                                Rank
                            </th>

                            <th className="w-[35%] px-2 py-3">
                                Participant
                            </th>

                            <th className="w-[25%] px-2 py-3 text-right">
                                Prediction
                            </th>

                            <th className="w-[25%] px-2 py-3 text-right">
                                Reward
                            </th>

                        </tr>

                    </thead>

                    <tbody>

                        <tr>

                            <td colSpan={4}>

                                <div className="flex flex-col items-center px-4 py-12 text-center">

                                    <div className="flex size-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                                        <Users size={30} />
                                    </div>

                                    <h4 className="mt-4 text-sm font-bold text-slate-800">
                                        Leaderboard not available yet
                                    </h4>

                                    <p className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500">
                                        Participant rankings and rewards
                                        will appear when contest results
                                        are available.
                                    </p>

                                </div>

                            </td>

                        </tr>

                    </tbody>

                </table>

            </div>

            {/* Privacy Notice */}

            <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3">

                <LockKeyhole
                    size={16}
                    className="mt-0.5 shrink-0 text-slate-500"
                />

                <p className="text-[11px] leading-relaxed text-slate-500">
                    Other participants&apos; predictions are not
                    displayed during the entry period.
                </p>

            </div>

        </div>
    );
}