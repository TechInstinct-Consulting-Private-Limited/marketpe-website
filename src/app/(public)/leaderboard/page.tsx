
import type { Metadata } from "next";

import Leaderboard from
  "@/components/home/Leaderboard";

export const metadata: Metadata = {
  title: "Leaderboard",
};

export default function LeaderboardPage() {
  return (
    <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto w-full max-w-[1600px]">

        <h1 className="mb-2 text-3xl font-bold text-[#081C2C]">
          MarketPe Rankings
        </h1>

        <p className="mb-7 text-sm text-slate-500">
          Explore top performers and
          prediction rankings.
        </p>

        <Leaderboard />

      </div>

    </main>
  );
}
