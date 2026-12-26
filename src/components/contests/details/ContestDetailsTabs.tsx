"use client";

import { useState } from "react";

import {
    BookOpen,
    ListOrdered,
    Trophy,
} from "lucide-react";

import ContestPrizes from "./ContestPrizes";
import ContestRules from "./ContestRules";
import ContestBoard from "./ContestBoard";

import type {
    ContestDetailsData,
    ContestTab,
} from "./contest-details.types";

const tabs = [
    {
        id: "prizes",
        label: "Prizes",
        icon: Trophy,
    },
    {
        id: "rules",
        label: "Rules",
        icon: BookOpen,
    },
    {
        id: "board",
        label: "Board",
        icon: ListOrdered,
    },
] as const;

export default function ContestDetailsTabs({
    contest,
    selectedTab,
    onTabChange,
}: {
    contest: ContestDetailsData;
    selectedTab?: ContestTab | null;
    onTabChange?: (tab: ContestTab) => void;
}) {
    const [localTab, setLocalTab] = useState<ContestTab | null>(null);
    const activeTab = selectedTab ?? localTab ?? (["SETTLED", "CANCELLED"].includes(contest.status) ? "board" : "prizes");
    const setActiveTab = (tab: ContestTab) => {
        setLocalTab(tab);
        onTabChange?.(tab);
    };

    return (
        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Tab Navigation */}

            <div className="grid grid-cols-3 border-b border-slate-200">

                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const active = activeTab === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex min-h-14 items-center justify-center gap-2 border-b-2 px-2 py-4 text-xs font-semibold transition-colors sm:text-sm focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#00865D] ${
                                active
                                    ? "border-[#00865D] bg-emerald-50/40 text-[#00865D]"
                                    : "border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                            }`}
                        >
                            <Icon size={18} />

                            {tab.label}
                        </button>
                    );
                })}

            </div>

            {/* Tab Content */}

            <div className="p-4 sm:p-5">

                {activeTab === "prizes" && (
                    <ContestPrizes contest={contest} />
                )}

                {activeTab === "rules" && (
                    <ContestRules contest={contest} />
                )}

                {activeTab === "board" && (
                    <ContestBoard contest={contest} />
                )}

            </div>

        </section>
    );
}