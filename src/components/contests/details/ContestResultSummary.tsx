import {
    Trophy,
    Target,
    Medal,
    RotateCcw,
    CircleHelp,
    XCircle,
} from "lucide-react";

import { formatWalletDisplayAmount } from "@/components/wallet/practice-wallet-presentation";

import type {
    ContestDetailsData,
} from "./contest-details.types";

interface ContestResultSummaryProps {
    contest: ContestDetailsData;
}

function formatDecimal(value: string | null): string {
    if (value === null) return "Unavailable";

    if (!/^\d+(?:\.\d+)?$/.test(value)) {
        return "Unavailable";
    }

    const [whole, fraction = ""] = value.split(".");

    const formattedWhole =
        new Intl.NumberFormat("en-IN").format(
            BigInt(whole)
        );

    const formattedFraction = fraction
        .padEnd(2, "0")
        .replace(/(\d{2}\d*?)0+$/, "$1");

    return `${formattedWhole}.${formattedFraction}`;
}

function ResultMetric({
    label,
    value,
}: {
    label: string;
    value: string;
}) {
    return (
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3">
            <p className="text-[11px] font-medium text-slate-500">
                {label}
            </p>

            <p className="mt-1.5 break-words text-sm font-bold tabular-nums text-slate-900">
                {value}
            </p>
        </div>
    );
}

export default function ContestResultSummary({
    contest,
}: ContestResultSummaryProps) {
    const entry = contest.participation ?? null;
    const settlement = contest.settlement;
    const configuration = contest.winnerConfiguration;

    if (
        contest.status !== "SETTLED" &&
        contest.status !== "CANCELLED"
    ) {
        return null;
    }

    if (!entry) return null;

    const isCancelled =
        contest.status === "CANCELLED";

    const isWon =
        !isCancelled && entry.status === "WON";

    const isLost =
        !isCancelled && entry.status === "LOST";

    const isHybrid =
        configuration.policy === "ACCURACY_HYBRID_V2";

    const accuracy =
        isHybrid &&
        configuration.maxPredictionErrorBps !== null
            ? `±${(
                configuration.maxPredictionErrorBps / 100
            ).toFixed(2)}%`
            : "Unavailable";

    const eligibility = isCancelled
        ? "Not evaluated"
        : entry.winnerEligible === true
          ? "Qualified"
          : entry.winnerEligible === false
            ? "Not qualified"
            : "Unavailable";

    function getResult() {
        if (isCancelled) {
            return {
                title: "Contest Cancelled",
                description:
                    settlement.cancelledReason ===
                    "INSUFFICIENT_PARTICIPANTS"
                        ? "Minimum participation requirement was not met."
                        : "This contest has been cancelled.",
                icon: RotateCcw,
                style: "border-blue-200 bg-blue-50 text-blue-700",
            };
        }

        if (isWon) {
            return {
                title: "Congratulations! You Won",
                description:
                    "Your prediction received a winning reward.",
                icon: Trophy,
                style: "border-emerald-200 bg-emerald-50 text-emerald-700",
            };
        }

        if (
            isLost &&
            entry?.winnerEligible === false
        ) {
            return {
                title: "Outside Accuracy Range",
                description:
                    "Your prediction did not satisfy the required accuracy criteria.",
                icon: Target,
                style: "border-rose-200 bg-rose-50 text-rose-700",
            };
        }

        if (
            isLost &&
            entry?.winnerEligible === true
        ) {
            return {
                title: "Qualified, No Reward",
                description:
                    "Your prediction qualified but did not receive a payable reward.",
                icon: Medal,
                style: "border-slate-200 bg-slate-50 text-slate-700",
            };
        }

        if (isLost) {
            return {
                title: "Better Luck Next Time",
                description:
                    "Your entry did not receive a winning reward.",
                icon: XCircle,
                style: "border-rose-200 bg-rose-50 text-rose-700",
            };
        }

        return {
            title: "Result Unavailable",
            description:
                "Your final entry result is currently unavailable.",
            icon: CircleHelp,
            style: "border-slate-200 bg-slate-50 text-slate-600",
        };
    }

    const result = getResult();
    const ResultIcon = result.icon;

    const rewardAvailable = isWon || isLost;

    return (
        <div className="space-y-4">

            {/* Result Header */}

            <div
                className={`rounded-xl border p-5 text-center ${result.style}`}
            >
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-white/80">
                    <ResultIcon size={30} />
                </div>

                <h3 className="mt-3 text-lg font-bold">
                    {result.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed">
                    {result.description}
                </p>

                {rewardAvailable && (
                    <div className="mt-4 border-t border-current/10 pt-4">
                        <p className="text-xs font-medium">
                            Final Reward
                        </p>

                        <p className="mt-1 break-all text-3xl font-bold tabular-nums">
                            {formatWalletDisplayAmount(entry.reward)}
                        </p>

                        <p className="mt-1 text-xs">
                            {contest.currency}
                        </p>
                    </div>
                )}

                {isCancelled && (
                    <div className="mt-4 border-t border-blue-200 pt-4">
                        <p className="text-xs font-medium">
                            Original Entry Fee
                        </p>

                        <p className="mt-1 break-all text-2xl font-bold tabular-nums">
                            {formatWalletDisplayAmount(contest.entryFee)}
                        </p>

                        <p className="mt-1 text-xs">
                            {contest.currency}
                        </p>

                        <p className="mt-2 text-[11px]">
                            Check your wallet transaction history
                            for refund confirmation.
                        </p>
                    </div>
                )}
            </div>

            {/* Prediction Performance */}

            <div>
                <h4 className="mb-3 text-sm font-bold text-slate-800">
                    Prediction Performance
                </h4>

                <div className="grid grid-cols-2 gap-2">

                    <ResultMetric
                        label="Your Prediction"
                        value={formatDecimal(
                            entry.predictionValue
                        )}
                    />

                    <ResultMetric
                        label="Final Market Value"
                        value={formatDecimal(
                            settlement.value
                        )}
                    />

                    {isHybrid && (
                        <>
                            <ResultMetric
                                label="Prediction Error"
                                value={formatDecimal(
                                    entry.predictionError
                                )}
                            />

                            <ResultMetric
                                label="Allowed Error"
                                value={accuracy}
                            />

                            <ResultMetric
                                label="Winner Eligibility"
                                value={eligibility}
                            />
                        </>
                    )}

                    <ResultMetric
                        label="Final Rank"
                        value={
                            !isCancelled &&
                            entry.rank !== null
                                ? `#${entry.rank}`
                                : "Unavailable"
                        }
                    />

                </div>
            </div>

            {/* Settlement Source */}

            {settlement.source && !isCancelled && (
                <div className="rounded-lg bg-slate-50 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                        Settlement Source
                    </p>

                    <p className="mt-1 break-words text-xs font-medium text-slate-700">
                        {settlement.source}
                    </p>
                </div>
            )}

        </div>
    );
}