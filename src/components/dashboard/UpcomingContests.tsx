"use client";

import Link from "next/link";
import { ArrowUpRight, CalendarDays, ChevronRight, Clock, Trophy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { instrumentConfig } from "@/config/dashboard";
import { routes } from "@/config/routes";
import { useContests } from "@/hooks/useContests";
import { contestTimeLabel, formatContestCurrency, isZeroContestAmount, toUnifiedContest } from "@/lib/contest-presentation";

export default function UpcomingContests() {
  const router = useRouter();
  const [now, setNow] = useState(() => Date.now());
  const { data, isLoading, isStale, error, refresh } = useContests({ status: "SOON", search: "", page: 1, pageSize: 3 });
  const contests = useMemo(() => (data?.contests ?? []).map(toUnifiedContest), [data]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  return <section className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2.5"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F1E9FF] text-[#7C3AED]"><CalendarDays size={21} /></div><div><h2 className="text-base font-bold text-[#081C2C]">Upcoming Contests</h2><p className="text-xs text-slate-500">Scheduled practice contests</p></div></div><Link href={`${routes.dashboardContests}?status=SOON`} className="inline-flex items-center gap-1 text-xs font-semibold text-[#00865D] hover:underline">View All<ChevronRight size={14} /></Link></div>{isStale && contests.length > 0 && <p className="mt-3 text-[11px] font-medium text-amber-700">Showing last verified schedule.</p>}<div className="mt-5 space-y-3">{isLoading && !data && <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 text-center text-xs font-medium text-slate-500">Loading upcoming contests…</div>}{error && !data && <div className="rounded-xl border border-rose-100 bg-rose-50 p-4 text-center"><p className="text-xs font-semibold text-rose-700">Unable to load upcoming contests.</p><button type="button" onClick={() => void refresh()} className="mt-2 text-xs font-bold text-[#00865D]">Try again</button></div>}{!isLoading && !error && data && contests.length === 0 && <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-center"><Trophy size={22} className="mx-auto text-slate-300" /><p className="mt-2 text-xs font-semibold text-slate-600">No upcoming contests</p></div>}{contests.map((contest) => { const config = instrumentConfig[contest.market.instrument] ?? instrumentConfig.nifty; const Icon = config.icon; return <article key={contest.id} className="min-w-0 rounded-xl border border-slate-200 p-3"><div className="flex items-center gap-3"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: config.background, color: config.color }}><Icon size={21} /></div><div className="min-w-0 flex-1"><h3 className="break-words text-xs font-bold text-[#081C2C] sm:text-sm">{contest.title}</h3><p className="mt-1 text-[11px] text-slate-500">{contest.market.name}</p></div></div><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><span className="inline-flex items-center gap-1 rounded-md bg-[#FFF3DF] px-2 py-1 text-[10px] font-medium text-[#B45309]"><Clock size={12} />{contestTimeLabel(contest, now)}</span><span className="text-xs font-semibold text-[#081C2C]">{isZeroContestAmount(contest.entryFee) ? "Free" : formatContestCurrency(contest.entryFee, contest.currency ?? "DEMO_USDT")}</span></div><button type="button" onClick={() => router.push(routes.dashboardContest(contest.id))} className="mt-3 flex min-h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-[#E0F8EE] px-3 py-2 text-xs font-bold text-[#00865D] transition-colors hover:bg-[#C8F1E2]">Explore Contest<ArrowUpRight size={14} /></button></article>; })}</div><p className="mt-4 text-center text-[11px] text-slate-400">Ordered by the configured contest schedule.</p></section>;
}
