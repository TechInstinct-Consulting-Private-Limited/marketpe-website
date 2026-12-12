"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CircleAlert, LoaderCircle } from "lucide-react";
import Link from "next/link";

import { routes } from "@/config/routes";

type ContestDetail = {
  id?: string;
  title?: string;
  question?: string;
  status?: string;
  currentPrice?: number | null;
  instrument?: { name?: string | null; exchange?: string | null };
  entryCredits?: number | null;
  prizePoolCredits?: number | null;
  currency?: "DEMO_USDT" | "DEMO_CREDITS";
};

type DetailResponse = {
  success?: boolean;
  data?: { contest?: ContestDetail };
};

const formatAmount = (amount: number | null | undefined) =>
  typeof amount === "number"
    ? new Intl.NumberFormat("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(amount)
    : "Unavailable";

export default function ContestDetailFoundation({
  publicId,
}: {
  publicId: string;
}) {
  const [contest, setContest] = useState<ContestDetail | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const loadContest = async () => {
      try {
        const response = await fetch(`/api/contests/${encodeURIComponent(publicId)}`, {
          cache: "no-store",
          signal: controller.signal,
        });
        const result = await response.json() as DetailResponse;
        const nextContest = result.data?.contest;

        if (!response.ok || result.success !== true || !nextContest) {
          throw new Error("Contest details are currently unavailable.");
        }

        if (!controller.signal.aborted) setContest(nextContest);
      } catch (caught) {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : "Contest details are currently unavailable.");
        }
      }
    };

    void loadContest();
    return () => controller.abort();
  }, [publicId]);

  const currency = contest?.currency === "DEMO_CREDITS"
    ? "Demo credits"
    : "Demo USDT";

  return (
    <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-3xl">
        <Link href={routes.dashboardContests} className="inline-flex items-center gap-2 text-sm font-semibold text-[#00865D] hover:underline">
          <ArrowLeft size={16} /> Back to contests
        </Link>
        {!contest && !error && <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-medium text-slate-500"><LoaderCircle className="mx-auto mb-3 animate-spin text-[#00865D]" size={24} />Loading contest details…</div>}
        {error && <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center text-sm font-semibold text-rose-700"><CircleAlert className="mx-auto mb-3" size={24} />{error}</div>}
        {contest && <article className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><div className="h-1 bg-[#00BF83]" /><div className="p-5 sm:p-6"><p className="text-xs font-bold uppercase tracking-wide text-[#00865D]">{contest.instrument?.name ?? "Market"}{contest.instrument?.exchange ? ` · ${contest.instrument.exchange}` : ""}</p><div className="mt-3 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold text-[#081C2C]">{contest.title}</h1><p className="mt-2 text-sm leading-relaxed text-slate-600">{contest.question}</p></div><span className="rounded-lg bg-[#E0F8EE] px-3 py-1.5 text-xs font-bold text-[#00865D]">{contest.status}</span></div><div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl bg-[#F0F8F5] p-4"><p className="text-xs font-medium text-slate-500">Current Market Price</p><p className="mt-2 text-xl font-bold tabular-nums text-[#081C2C]">{formatAmount(contest.currentPrice)}</p></div><div className="rounded-xl border border-[#F8E7C5] bg-[#FFF8EC] p-4"><p className="text-xs font-medium text-[#B45309]">Prize Pool</p><p className="mt-2 text-xl font-bold tabular-nums text-[#92400E]">{formatAmount(contest.prizePoolCredits)}</p><p className="text-xs text-[#B45309]">{currency}</p></div><div className="rounded-xl border border-slate-100 bg-[#F8FAFC] p-4"><p className="text-xs font-medium text-slate-500">Entry Fee</p><p className="mt-2 text-xl font-bold tabular-nums text-[#081C2C]">{formatAmount(contest.entryCredits)}</p><p className="text-xs text-slate-500">{currency}</p></div></div><div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-800">Contest participation and prediction submission are not enabled on the website yet. This page shows the verified contest data only.</div></div></article>}
      </div>
    </main>
  );
}
