
import type { Metadata } from "next";

import MarketOverview from
  "@/components/home/MarketOverview";

export const metadata: Metadata = {
  title: "Markets",
};

export default function MarketsPage() {
  return (
    <main className="min-h-[70vh] bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto w-full max-w-[1600px]">

        <h1 className="mb-2 text-3xl font-bold text-[#081C2C]">
          Explore Markets
        </h1>

        <p className="mb-7 text-sm text-slate-500">
          Discover market indices and
          cryptocurrency information.
        </p>

        <MarketOverview />

      </div>

    </main>
  );
}
