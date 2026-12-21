import {
    Clock3,
    Info,
    ShieldCheck,
    Target,
    Trophy,
    Wallet,
    Users,
    Percent,
    Medal,
} from "lucide-react";

import type { ContestDetailsData } from "./contest-details.types";

interface ContestRulesProps {
    contest: ContestDetailsData;
}

const steps = [
    {
        title: "Join the Contest",
        description:
            "Enter the contest using your available Practice wallet balance.",
        icon: Wallet,
        style: "bg-blue-50 text-blue-600",
    },
    {
        title: "Submit Your Prediction",
        description:
            "Enter your predicted market value before the entry deadline.",
        icon: Target,
        style: "bg-emerald-50 text-emerald-600",
    },
    {
        title: "Wait for Market Results",
        description:
            "Wait for the scheduled market observation and contest settlement.",
        icon: Clock3,
        style: "bg-violet-50 text-violet-600",
    },
    {
        title: "Results & Rewards",
        description:
            "Rewards are determined according to the configured contest settlement rules.",
        icon: Trophy,
        style: "bg-amber-50 text-amber-600",
    },
];

export default function ContestRules({
    contest,
}: ContestRulesProps) {
    const configuration = contest.winnerConfiguration;

    const isHybrid =
        configuration.policy === "ACCURACY_HYBRID_V2";

    const isLegacy =
        configuration.policy === "LEGACY_CLOSEST_V1";

    const accuracyPercent =
        configuration.maxPredictionErrorBps === null
            ? null
            : (
                configuration.maxPredictionErrorBps / 100
            ).toFixed(2);

    const hybridRules = [
        `At least ${configuration.minimumParticipants} participants are required before the contest starts.`,

        `Your prediction must be within ±${accuracyPercent}% of the final settlement value to qualify for rewards.`,

        "Eligible predictions are ranked by their absolute difference from the final settlement value. The closest prediction ranks first.",

        `Prize allocation covers up to ${configuration.maxPaidWinners} configured rank positions. Tied predictions may share rewards across the rank cutoff.`,

        "If only one participant qualifies, that participant receives the configured first-rank base prize.",

        "If two or more participants qualify, the full prize pool is redistributed according to the applicable rank weights and tie rules.",

        "If no participant qualifies, no prize rewards are distributed.",

        "If the minimum participation requirement is not met when the contest starts, the contest is cancelled and entry fees are refunded.",
    ];

    return (
        <div className="min-w-0 space-y-6">

            {/* About This Contest */}

            <section>

                <div className="flex items-center gap-3">

                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#00865D]">
                        <Info size={21} />
                    </div>

                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            About This Contest
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Understand the prediction objective
                        </p>
                    </div>

                </div>

                <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">

                    <p className="text-sm leading-relaxed text-slate-600">
                        {contest.question}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">

                        <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                            {contest.instrument.name}
                        </span>

                        <span className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                            {contest.instrument.exchange}
                        </span>

                        <span className="rounded-md bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-[#00865D]">
                            {contest.contestType}
                        </span>

                    </div>

                </div>

            </section>

            {/* How to Play */}

            <section>

                <h3 className="text-base font-bold text-slate-900">
                    How to Play
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                    Follow these four simple steps
                </p>

                <div className="mt-4 divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">

                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <div
                                key={step.title}
                                className="flex items-start gap-3 p-4 sm:items-center"
                            >

                                <div
                                    className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${step.style}`}
                                >
                                    <Icon size={22} />
                                </div>

                                <div className="min-w-0 flex-1">

                                    <h4 className="text-sm font-semibold text-slate-800">
                                        {step.title}
                                    </h4>

                                    <p className="mt-1 text-xs leading-relaxed text-slate-500">
                                        {step.description}
                                    </p>

                                </div>

                                <span className="shrink-0 text-xl font-bold tabular-nums text-slate-200">
                                    {String(index + 1).padStart(2, "0")}
                                </span>

                            </div>
                        );
                    })}

                </div>

            </section>


           {/* Winning Criteria */}
            <section>
                <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#00865D]">
                        <Trophy size={21} />
                    </div>

                    <div>
                        <h3 className="text-base font-bold text-slate-900">
                            Winning Criteria
                        </h3>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Understand how winners and rewards are determined
                        </p>
                    </div>
                </div>

                {isHybrid ? (
                    <div className="mt-4 space-y-4">

                        {/* Configuration Summary */}
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">

                            {[
                                {
                                    label: "Min. Participants",
                                    value: configuration.minimumParticipants,
                                    icon: Users,
                                    style: "bg-blue-50 text-blue-600",
                                },
                                {
                                    label: "Accuracy Range",
                                    value: `±${accuracyPercent}%`,
                                    icon: Percent,
                                    style: "bg-emerald-50 text-emerald-600",
                                },
                                {
                                    label: "Paid Rank Slots",
                                    value: configuration.maxPaidWinners,
                                    icon: Medal,
                                    style: "bg-amber-50 text-amber-600",
                                },
                            ].map((metric) => {
                                const Icon = metric.icon;

                                return (
                                    <div
                                        key={metric.label}
                                        className="rounded-xl border border-slate-200 bg-white p-3"
                                    >
                                        <div
                                            className={`flex size-9 items-center justify-center rounded-lg ${metric.style}`}
                                        >
                                            <Icon size={19} />
                                        </div>

                                        <p className="mt-3 text-[11px] font-medium text-slate-500">
                                            {metric.label}
                                        </p>

                                        <p className="mt-1 text-xl font-bold tabular-nums text-slate-900">
                                            {metric.value}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Accuracy Explanation */}
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                            <div className="flex items-center gap-2">
                                <Target
                                    size={18}
                                    className="text-[#00865D]"
                                />

                                <h4 className="text-sm font-semibold text-emerald-800">
                                    Accuracy-Based Qualification
                                </h4>
                            </div>

                            <p className="mt-2 text-xs leading-relaxed text-emerald-700">
                                Being the closest participant does not
                                automatically guarantee a reward.
                                Your prediction must first satisfy the
                                configured accuracy requirement.
                            </p>
                        </div>

                        {/* Dynamic Settlement Rules */}
                        <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
                            {hybridRules.map((rule, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 p-3 sm:p-4"
                                >
                                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-[#00865D]">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>

                                    <p className="text-xs leading-relaxed text-slate-600 sm:text-sm">
                                        {rule}
                                    </p>
                                </div>
                            ))}
                        </div>

                    </div>
                ) : isLegacy ? (
                    <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                        <h4 className="text-sm font-semibold text-slate-800">
                            Closest Prediction
                        </h4>

                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                            Predictions are ranked by their absolute
                            difference from the final settlement value.
                            Rewards are determined according to the
                            original contest settlement rules.
                        </p>
                    </div>
                ) : (
                    <div className="mt-4 rounded-xl border border-amber-100 bg-amber-50 p-4">
                        <h4 className="text-sm font-semibold text-amber-800">
                            Winning Criteria Unavailable
                        </h4>

                        <p className="mt-2 text-xs leading-relaxed text-amber-700">
                            The winner configuration is currently
                            unavailable. Please review the contest
                            rules before participating.
                        </p>
                    </div>
                )}
            </section>


            {/* Important Guidelines */}

            <section>

                <h3 className="text-base font-bold text-slate-900">
                    Important Guidelines
                </h3>

                <div className="mt-3 space-y-3">

                    {[
                        "Submit a valid positive market prediction.",
                        "Complete your entry before the prediction lock time.",
                        "Ensure sufficient Practice wallet balance before joining.",
                        "Final rewards are subject to the configured contest rules.",
                    ].map((rule) => (
                        <div
                            key={rule}
                            className="flex items-start gap-2.5"
                        >

                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#00865D]" />

                            <p className="text-sm leading-relaxed text-slate-600">
                                {rule}
                            </p>

                        </div>
                    ))}

                </div>

            </section>

            {/* Practice Disclaimer */}

            <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">

                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <ShieldCheck size={23} />
                </div>

                <div className="min-w-0">

                    <h4 className="text-sm font-semibold text-blue-800">
                        Practice Mode
                    </h4>

                    <p className="mt-1 text-xs leading-relaxed text-blue-700">
                        All entries and rewards use virtual Demo USDT.
                        No real money is involved. Practice rewards
                        cannot be withdrawn as real funds.
                    </p>

                </div>

            </div>

        </div>
    );
}