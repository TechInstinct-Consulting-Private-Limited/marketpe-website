"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, List, Search, Trophy } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import ContestCard from "@/components/contests/ContestCard";
import ContestListView from "@/components/contests/ContestListView";
import { routes } from "@/config/routes";
import { useContests } from "@/hooks/useContests";
import { contestTimeLabel, toUnifiedContest } from "@/lib/contest-presentation";
import type { ContestStatus } from "@/lib/contest-api";

const VIEW_STORAGE_KEY = "marketpe:contest-discovery-view";
const FILTERS: Array<{ id: ContestStatus; label: string }> = [{ id: "ALL", label: "All" }, { id: "OPEN", label: "Open" }, { id: "SOON", label: "Upcoming" }, { id: "LIVE", label: "Live" }];
type View = "card" | "list";

function initialStatus(value: string | null): ContestStatus {
  return FILTERS.some((filter) => filter.id === value) ? value as ContestStatus : "ALL";
}

function initialView(): View {
  if (typeof window === "undefined") return "card";
  try {
    return window.localStorage.getItem(VIEW_STORAGE_KEY) === "list" ? "list" : "card";
  } catch {
    return "card";
  }
}

export default function DashboardContestDiscovery() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<ContestStatus>(() => initialStatus(searchParams.get("status")));
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [view, setView] = useState<View>(initialView);
  const [now, setNow] = useState(() => Date.now());
  const { data, isLoading, isStale, error, refresh, effectiveSearch } = useContests({ status, search, page });

  const contests = useMemo(() => (data?.contests ?? []).map(toUnifiedContest), [data]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try { window.localStorage.setItem(VIEW_STORAGE_KEY, view); } catch { /* Storage is optional. */ }
  }, [view]);

  const selectStatus = (nextStatus: ContestStatus) => {
    if (nextStatus !== status) { setStatus(nextStatus); setPage(1); }
  };

  const updateSearch = (value: string) => { setSearch(value); setPage(1); };
  const openContest = (publicId: string) => router.push(routes.dashboardContest(publicId));
  const totalPages = data?.pagination.totalPages ?? 0;
  const shownSearch = search !== effectiveSearch && search.trim() ? "Searching…" : null;

  return <section className="min-w-0">
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><h1 className="text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">Prediction Contests</h1><p className="mt-2 text-sm leading-6 text-slate-500">Explore market prediction contests and test your skills with virtual funds.</p></div></div>
    <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"><div className="flex flex-col gap-3 sm:flex-row sm:items-center"><label className="relative block"><span className="sr-only">Search contests</span><Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => updateSearch(event.target.value)} maxLength={100} placeholder="Search contest or instrument" className="min-h-10 w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#081C2C] outline-none transition focus:border-[#00BF83] sm:w-64" /></label><div role="group" aria-label="Contest status" className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">{FILTERS.map((filter) => <button key={filter.id} type="button" aria-pressed={status === filter.id} onClick={() => selectStatus(filter.id)} className={`rounded-lg px-3 py-2 text-xs font-bold transition-colors ${status === filter.id ? "bg-[#E0F8EE] text-[#00865D]" : "text-slate-500 hover:bg-slate-100"}`}>{filter.label}</button>)}</div></div><div role="group" aria-label="Contest view" className="flex w-fit items-center gap-1 rounded-xl border border-slate-200 bg-white p-1"><button type="button" aria-label="Card View" aria-pressed={view === "card"} onClick={() => setView("card")} className={`rounded-lg p-2 ${view === "card" ? "bg-slate-100 text-[#00865D]" : "text-slate-500"}`}><LayoutGrid size={18} /></button><button type="button" aria-label="List View" aria-pressed={view === "list"} onClick={() => setView("list")} className={`rounded-lg p-2 ${view === "list" ? "bg-slate-100 text-[#00865D]" : "text-slate-500"}`}><List size={18} /></button></div></div>
    {isStale && data && <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">Showing the last verified results while the contest service reconnects.</div>}
    {shownSearch && <p className="mt-3 text-xs font-medium text-slate-500">{shownSearch}</p>}
    {error && !data && <div className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"><p className="text-sm font-semibold text-rose-700">{error}</p><button type="button" onClick={() => void refresh()} className="mt-3 text-sm font-bold text-[#00865D]">Try again</button></div>}
    {isLoading && !data && <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm font-medium text-slate-500">Loading authenticated contests…</div>}
    {!isLoading && !error && data && contests.length === 0 && <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-10 text-center"><Trophy size={30} className="mx-auto text-slate-300" /><p className="mt-3 text-sm font-semibold text-[#081C2C]">No contests found</p><p className="mt-1 text-xs text-slate-500">Try a different search or status filter.</p></div>}
    {contests.length > 0 && <div className="mt-5">{view === "card" ? <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{contests.map((contest) => <ContestCard key={contest.id} contest={contest} timeLabel={contestTimeLabel(contest, now)} onAction={() => openContest(contest.id)} />)}</div> : <ContestListView contests={contests} now={now} onAction={(contest) => openContest(contest.id)} />}</div>}
    {data && totalPages > 1 && <nav aria-label="Contest pagination" className="mt-6 flex items-center justify-between gap-3"><p className="text-xs font-medium text-slate-500">Page {data.pagination.page} of {totalPages} · {data.pagination.total} contests</p><div className="flex gap-2"><button type="button" disabled={page <= 1 || isLoading} onClick={() => setPage((current) => Math.max(1, current - 1))} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"><ChevronLeft size={15} />Previous</button><button type="button" disabled={page >= totalPages || isLoading} onClick={() => setPage((current) => current + 1)} className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50">Next<ChevronRight size={15} /></button></div></nav>}
  </section>;
}
