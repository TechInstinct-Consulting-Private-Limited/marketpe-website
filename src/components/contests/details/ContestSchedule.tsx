import {
    CalendarClock,
    LockKeyhole,
    LockKeyholeOpen,
    Target,
} from "lucide-react";

import type { ContestDetailsData } from "./contest-details.types";

interface ContestScheduleProps {
    contest: ContestDetailsData;
}

function formatDate(value: string) {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
}

function formatTime(value: string) {
    return new Intl.DateTimeFormat("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    })
        .format(new Date(value))
        .toUpperCase();
}

export default function ContestSchedule({
    contest,
}: ContestScheduleProps) {
    const milestones = [
        {
            title: "Entries Open",
            description: "Entry starts",
            date: contest.schedule.opensAt,
            icon: LockKeyholeOpen,
            iconStyle: "bg-emerald-50 text-emerald-600",
            textStyle: "text-emerald-600",
        },
        {
            title: "Prediction Lock",
            description: "Entry deadline",
            date: contest.schedule.locksAt,
            icon: LockKeyhole,
            iconStyle: "bg-amber-50 text-amber-600",
            textStyle: "text-amber-600",
        },
        {
            title: "Target Time",
            description: "Market observation",
            date: contest.schedule.targetAt,
            icon: Target,
            iconStyle: "bg-blue-50 text-blue-600",
            textStyle: "text-blue-600",
        },
    ];

    return (
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

            {/* Section header */}

            <div className="flex items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#00865D]">
                        <CalendarClock size={21} />
                    </div>

                    <div>
                        <h2 className="text-base font-bold text-slate-900">
                            Contest Schedule
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Important contest milestones
                        </p>
                    </div>

                </div>

                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[10px] font-semibold text-slate-500">
                    IST
                </span>

            </div>

            {/* Timeline */}

            <div className="relative mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-2">

                <div className="absolute left-[16.66%] right-[16.66%] top-6 hidden border-t-2 border-dashed border-slate-200 sm:block" />

                {milestones.map((milestone) => {
                    const Icon = milestone.icon;

                    return (
                        <div
                            key={milestone.title}
                            className="relative flex min-w-0 items-center gap-3 sm:flex-col sm:gap-2 sm:text-center"
                        >

                            <div
                                className={`relative z-10 flex size-12 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${milestone.iconStyle}`}
                            >
                                <Icon size={22} />
                            </div>

                            <div className="min-w-0">

                                <h3 className="text-xs font-semibold text-slate-800 sm:text-sm">
                                    {milestone.title}
                                </h3>

                                <p className="mt-1 text-[11px] text-slate-500">
                                    {formatDate(milestone.date)}
                                </p>

                                <p className="mt-1 text-sm font-bold tabular-nums text-slate-900 sm:text-base">
                                    {formatTime(milestone.date)}
                                </p>

                                <p
                                    className={`mt-1 text-[10px] font-medium ${milestone.textStyle}`}
                                >
                                    {milestone.description}
                                </p>

                            </div>

                        </div>
                    );
                })}

            </div>

        </section>
    );
}