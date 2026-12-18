
"use client";

import { useState } from "react";
import {
  ChartNoAxesCombined,
  Target,
} from "lucide-react";

import PerformanceChart from "./PerformanceChart";
import DashboardEmptyState from "./DashboardEmptyState";

import { performancePeriods } from "@/config/dashboard";
import { routes } from "@/config/routes";

import type {
  PerformancePeriod,
  PerformanceData,
} from "@/types/dashboard";

interface PredictionPerformanceProps {
  performance: Record<PerformancePeriod, PerformanceData>;
}

export default function PredictionPerformance({
  performance,
}: PredictionPerformanceProps) {
  const [period, setPeriod] =
    useState<PerformancePeriod>("7D");

  const current = performance[period];

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div className="flex min-w-0 items-center gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0F8EE] text-[#00865D]">
            <ChartNoAxesCombined size={21} />
          </div>

          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#081C2C] sm:text-lg">
              Prediction Performance
            </h2>

            <p className="mt-0.5 text-xs text-slate-500">
              Your prediction accuracy trend
            </p>
          </div>

        </div>

        <div
          role="group"
          aria-label="Performance period"
          className="flex rounded-lg bg-slate-100 p-1"
        >
          {performancePeriods.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={period === item}
              onClick={() => setPeriod(item)}
              className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                period === item
                  ? "bg-white text-[#00865D] shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      {current.totalPredictions === 0 ? (
        <div className="mt-5">
          <DashboardEmptyState
            icon={Target}
            title="No predictions yet"
            description="Join your first contest to start tracking your prediction performance."
            actionLabel="Explore Contests"
            actionHref={routes.dashboardContests}
          />
        </div>
      ) : (
        <>

          <div className="mt-6 flex items-center gap-3">

            <span className="text-3xl font-bold tracking-tight text-[#081C2C] tabular-nums sm:text-4xl">
              {current.accuracy}%
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E0F8EE] px-2.5 py-1.5 text-xs font-semibold text-[#00865D]">
              <Target size={14} />
              Accuracy
            </span>

          </div>

          <div className="mt-5">
            <PerformanceChart
              key={period}
              data={current.chartData}
              labels={current.chartLabels}
            />
          </div>

          <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 border-t border-slate-100 pt-5">

            <div className="min-w-0 px-1 text-center">
              <p className="text-xl font-bold text-[#081C2C] tabular-nums sm:text-2xl">
                {current.totalPredictions}
              </p>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Predictions
              </p>
            </div>

            <div className="min-w-0 px-1 text-center">
              <p className="text-xl font-bold text-[#00865D] tabular-nums sm:text-2xl">
                {current.correctPredictions}
              </p>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Correct
              </p>
            </div>

            <div className="min-w-0 px-1 text-center">
              <p className="text-xl font-bold text-[#DC2626] tabular-nums sm:text-2xl">
                {current.incorrectPredictions}
              </p>

              <p className="mt-1 text-[11px] text-slate-500 sm:text-xs">
                Incorrect
              </p>
            </div>

          </div>

          <p className="mt-4 text-center text-[11px] text-slate-400">
            Illustrative prediction performance
          </p>

        </>
      )}

    </section>
  );
}
