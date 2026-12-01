"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";

import ContestCard from "@/components/contests/ContestCard";

import ContestPreviewModal from "@/components/home/ContestPreviewModal";

import { contests } from "@/config/contests";

import type { UnifiedContest } from "@/types/contest";

const filters = [
  "All Contests",
  "Indices",
  "Crypto",
] as const;

type ContestFilter = (typeof filters)[number];

export default function PredictionContests() {
  const [activeFilter, setActiveFilter] =
    useState<ContestFilter>("All Contests");

  const [selectedContest, setSelectedContest] =
    useState<UnifiedContest | null>(null);

  const filteredContests = contests.filter(
    (contest) => {
      if (activeFilter === "All Contests") {
        return true;
      }

      return contest.category === activeFilter;
    }
  );

  return (
    <section
      id="contests"
      aria-labelledby="prediction-contests-heading"
      className="w-full scroll-mt-24"
    >

      {/* Section Header */}

      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF3DF] text-[#D97706]">
            <Trophy size={23} strokeWidth={2} />
          </div>

          <div>

            <h2
              id="prediction-contests-heading"
              className="text-lg font-bold text-[#081C2C] sm:text-xl"
            >
              Prediction Contests
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Test your market knowledge and
              explore prediction challenges
            </p>

          </div>

        </div>

        {/* Contest Filters */}

        <div
          aria-label="Filter prediction contests"
          className="flex w-fit max-w-full items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >

          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
              className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                activeFilter === filter
                  ? "bg-[#00BF83] text-[#062B36]"
                  : "text-slate-500 hover:bg-slate-100"
              }`}
            >
              {filter}
            </button>
          ))}

        </div>

      </div>

      {/* Preview Information */}

      <div className="mb-4 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-700">
        Practice contest preview. Market prices,
        rewards and participation counts are
        illustrative. Contest joining is not
        enabled yet.
      </div>

      {/* Unified Contest Grid */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 min-[1600px]:grid-cols-4">

        {filteredContests.map((contest) => (
          <ContestCard
            key={contest.id}
            contest={contest}
            onAction={setSelectedContest}
          />
        ))}

      </div>

      {/* Empty State */}

      {filteredContests.length === 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">

          <Trophy
            size={32}
            className="mx-auto text-slate-300"
          />

          <p className="mt-3 text-sm font-semibold text-[#081C2C]">
            No contests available
          </p>

        </div>
      )}

      {/* Contest Preview Modal */}

      <ContestPreviewModal
        contest={selectedContest}
        onClose={() => setSelectedContest(null)}
      />

    </section>
  );
}