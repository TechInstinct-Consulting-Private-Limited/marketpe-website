import {
    Clock3,
    Info,
    ShieldCheck,
    Target,
    Trophy,
    Wallet,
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