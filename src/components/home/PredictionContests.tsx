
"use client";

import { useEffect, useState } from "react";
import { Trophy } from "lucide-react";

import ContestCard from "@/components/home/ContestCard";
import ContestPreviewModal from "@/components/home/ContestPreviewModal";

import {
  contests,
  type Contest,
} from "@/config/contests";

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
    useState<Contest | null>(null);

  const [startTime, setStartTime] =
    useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setStartTime(Date.now());
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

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

            <Trophy
              size={23}
              strokeWidth={2}
            />

          </div>

          <div>

            <h2
              id="prediction-contests-heading"
              className="text-lg font-bold text-[#081C2C] sm:text-xl"
            >
              Prediction Contests
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Test your market knowledge
              and explore prediction challenges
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
              aria-pressed={
                activeFilter === filter
              }
              onClick={() =>
                setActiveFilter(filter)
              }
              className={`
                whitespace-nowrap
                rounded-md
                px-3
                py-2
                text-xs
                font-semibold
                transition-colors
                ${
                  activeFilter === filter
                    ? "bg-[#00BF83] text-[#062B36]"
                    : "text-slate-500 hover:bg-slate-100"
                }
              `}
            >
              {filter}
            </button>
          ))}
        </div>

      </div>

      {/* Contest Grid */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {filteredContests.map((contest) => (
          <ContestCard
            key={contest.id}
            contest={contest}
            endTime={
              startTime === null
                ? null
                : startTime +
                  contest.durationSeconds * 1000
            }
            onJoin={setSelectedContest}
          />
        ))}

      </div>

      {/* Demo Information */}

      <p className="mt-3 text-xs text-slate-400">
        Contest details, participant counts
        and countdowns are for demonstration only.
      </p>

      {/* Contest Preview Modal */}

      <ContestPreviewModal
        contest={selectedContest}
        onClose={() =>
          setSelectedContest(null)
        }
      />

    </section>
  );
}
