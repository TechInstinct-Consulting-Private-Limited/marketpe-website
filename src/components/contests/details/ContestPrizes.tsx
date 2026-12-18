import { Info, Medal, Trophy } from "lucide-react";

import type { ContestDetailsData } from "./contest-details.types";

interface ContestPrizesProps {
    contest: ContestDetailsData;
}

const formatAmount = (value: string) =>
    new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(value));

const podium = [
    {
        rank: "2",
        title: "2nd Place",
        style: "border-slate-200 bg-slate-50 text-slate-600",
        iconStyle: "bg-slate-200/70 text-slate-600",
        height: "min-h-[155px]",
    },
    {
        rank: "1",
        title: "1st Place",
        style: "border-amber-200 bg-amber-50 text-amber-700",
        iconStyle: "bg-amber-100 text-amber-600",
        height: "min-h-[185px]",
    },
    {
        rank: "3",
        title: "3rd Place",
        style: "border-orange-100 bg-orange-50 text-orange-700",
        iconStyle: "bg-orange-100 text-orange-600",
        height: "min-h-[145px]",
    },
];

export default function ContestPrizes({
    contest,
}: ContestPrizesProps) {
    return (
        <div className="min-w-0 space-y-5">

            <div>
                <h3 className="text-base font-bold text-slate-900">
                    Prize Distribution
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                    Compete for the top positions
                </p>
            </div>

            {/* Prize podium */}

            <div className="grid grid-cols-3 items-end gap-2 sm:gap-3">

                {podium.map((position) => {
                    const prize = contest.prizes.find(
                        (item) => item.rank === position.rank,
                    );

                    if (!prize) return null;

                    return (
                        <div
                            key={position.rank}
                            className={`flex min-w-0 flex-col items-center justify-center rounded-xl border px-2 py-4 text-center ${position.style} ${position.height}`}
                        >

                            <p className="text-[10px] font-bold uppercase tracking-wide sm:text-xs">
                                {position.title}
                            </p>

                            <div
                                className={`mt-3 flex size-10 items-center justify-center rounded-full sm:size-12 ${position.iconStyle}`}
                            >
                                <Trophy size={23} />
                            </div>

                            <p className="mt-3 max-w-full break-all text-base font-bold tabular-nums sm:text-2xl">
                                {formatAmount(prize.amount)}
                            </p>

                            <p className="mt-1 text-[9px] font-medium sm:text-[10px]">
                                {contest.currency}
                            </p>

                            <span className="mt-2 rounded-md bg-white/70 px-2 py-1 text-[10px] font-semibold">
                                {prize.percentage}%
                            </span>

                        </div>
                    );
                })}

            </div>

            {/* Prize distribution table */}

            <div className="overflow-hidden rounded-xl border border-slate-200">

                <table className="w-full table-fixed text-left">

                    <thead className="bg-slate-50">

                        <tr className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs">

                            <th className="px-3 py-3">
                                Rank
                            </th>

                            <th className="px-2 py-3 text-center">
                                Allocation
                            </th>

                            <th className="px-3 py-3 text-right">
                                Prize
                            </th>

                        </tr>

                    </thead>

                    <tbody className="divide-y divide-slate-100">

                        {contest.prizes.map((prize) => (
                            <tr
                                key={prize.rank}
                                className="transition-colors hover:bg-slate-50"
                            >

                                <td className="px-3 py-3">

                                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 sm:text-sm">

                                        <Medal
                                            size={17}
                                            className="shrink-0 text-amber-500"
                                        />

                                        {prize.rank}

                                    </div>

                                </td>

                                <td className="px-2 py-3 text-center text-xs font-medium text-slate-500 sm:text-sm">
                                    {prize.percentage}%
                                </td>

                                <td className="px-3 py-3 text-right">

                                    <p className="break-all text-xs font-bold tabular-nums text-[#00865D] sm:text-sm">
                                        {formatAmount(prize.amount)}
                                    </p>

                                    <p className="mt-0.5 text-[9px] text-slate-400">
                                        {contest.currency}
                                    </p>

                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

            <div className="flex items-start gap-2 rounded-lg bg-slate-50 p-3">

                <Info
                    size={15}
                    className="mt-0.5 shrink-0 text-slate-400"
                />

                <p className="text-[11px] leading-relaxed text-slate-500">
                    Illustrative prize distribution. Final rewards
                    depend on the configured contest rules.
                </p>

            </div>

        </div>
    );
}