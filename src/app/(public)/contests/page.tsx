
import type { Metadata } from "next";

import PredictionContests from
  "@/components/home/PredictionContests";

export const metadata: Metadata = {
  title: "Contests",
};

export default function ContestsPage() {
  return (
    <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto w-full max-w-[1600px]">

        <h1 className="mb-2 text-3xl font-bold text-[#081C2C]">
          Explore Contests
        </h1>

        <p className="mb-7 text-sm text-slate-500">
          Discover available prediction
          contest demonstrations.
        </p>

        <PredictionContests variant="explore" />

      </div>

    </main>
  );
}
