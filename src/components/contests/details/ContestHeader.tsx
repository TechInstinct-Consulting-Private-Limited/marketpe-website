import { Activity, ArrowLeft } from "lucide-react";
import Link from "next/link";

import { routes } from "@/config/routes";
import type { ContestDetailsData } from "./contest-details.types";

interface ContestHeaderProps {
    contest: ContestDetailsData;
}

const statusStyles: Record<string, string> = {
    OPEN: "bg-emerald-50 text-emerald-700",
    LIVE: "bg-blue-50 text-blue-700",
    SOON: "bg-amber-50 text-amber-700",
    CLOSED: "bg-slate-100 text-slate-600",
    SETTLED: "bg-violet-50 text-violet-700",
    CANCELLED: "bg-rose-50 text-rose-700",
};

export default function ContestHeader({
    contest,
}: ContestHeaderProps) {
    return (
        <header className="min-w-0">

            <Link
                href={routes.dashboardContests}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#00865D] hover:opacity-75"
            >
                <ArrowLeft size={17} />
                Back to contests
            </Link>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                <div className="flex min-w-0 items-center gap-3">

                    <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#E0F8EE] text-[#00865D] sm:size-14">
                        <Activity size={27} />
                    </div>

                    <div className="min-w-0">

                        <h1 className="break-words text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">
                            {contest.instrument.name}
                        </h1>

                        <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                            {contest.contestType}
                            {" · "}
                            {contest.instrument.exchange}
                        </p>

                    </div>

                </div>

                <div className="flex flex-wrap items-center gap-2">

                    <span className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                        {contest.mode === "practice"
                            ? "Practice Mode"
                            : "Real Mode"}
                    </span>

                    <span
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            statusStyles[contest.status] ??
                            "bg-slate-100 text-slate-600"
                        }`}
                    >
                        <span className="size-1.5 rounded-full bg-current" />

                        {contest.status}
                    </span>

                </div>

            </div>

        </header>
    );
}