
"use client";

import { useEffect, useState } from "react";
import { ChartNoAxesCombined } from "lucide-react";

import MarketCard from "@/components/home/MarketCard";
import { markets } from "@/config/markets";
import { homeMarketCode, mergeHomeQuotes, readHomeMarketResponse, restQuoteFor, type HomeQuotes } from "@/lib/home-market-presentation";

const filters = [
  "All Markets",
  "Indices",
  "Crypto",
] as const;

type MarketFilter = (typeof filters)[number];

export default function MarketOverview() {
  const [activeFilter, setActiveFilter] =
    useState<MarketFilter>("All Markets");

  const [quotes, setQuotes] = useState<HomeQuotes>({});
  const [clock, setClock] = useState(0);

  useEffect(() => {
    let active = true;
    let pending: AbortController | null = null;

    const refresh = async () => {
      setClock(Date.now());
      if (document.visibilityState !== "visible" || pending) return;
      const request = new AbortController();
      pending = request;
      try {
        const response = await fetch("/api/home-market", { cache: "no-store", signal: request.signal });
        if (!response.ok) throw new Error("Market data unavailable.");
        const payload: unknown = await response.json();
        const receivedAt = Date.now();
        const incoming = readHomeMarketResponse(payload, receivedAt);
        if (active && !request.signal.aborted) {
          setQuotes(previous => mergeHomeQuotes(previous, incoming));
          setClock(receivedAt);
        }
      } catch {
        // Keep the last verified observation, with its real date and delayed label.
        // Never replace a failed request with an illustrative quote.
      } finally {
        if (pending === request) pending = null;
      }
    };
    const refreshVisible = () => { if (document.visibilityState === "visible") void refresh(); };
    void refresh();
    const interval = window.setInterval(refreshVisible, 30_000);
    window.addEventListener("focus", refreshVisible);
    document.addEventListener("visibilitychange", refreshVisible);
    return () => {
      active = false;
      pending?.abort();
      window.clearInterval(interval);
      window.removeEventListener("focus", refreshVisible);
      document.removeEventListener("visibilitychange", refreshVisible);
    };
  }, []);

  const filteredMarkets = markets.filter(
    (market) => {
      if (activeFilter === "Indices") {
        return market.category === "Index";
      }

      if (activeFilter === "Crypto") {
        return market.category === "Crypto";
      }

      return true;
    }
  );

  return (
    <section
      id="markets"
      aria-labelledby="market-overview-heading"
      className="w-full scroll-mt-24"
    >
      {/* Section Header */}

      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E0F8EE] text-[#00865D]">

            <ChartNoAxesCombined
              size={23}
              strokeWidth={2}
            />

          </div>

          <div>

            <h2
              id="market-overview-heading"
              className="text-lg font-bold text-[#081C2C] sm:text-xl"
            >
              Market Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              Explore major market indices and assets
            </p>

          </div>

        </div>

        {/* Market Filters */}

        <div
          aria-label="Filter markets"
          className="flex w-fit max-w-full items-center gap-1 rounded-lg border border-slate-200 bg-white p-1"
        >
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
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

      {/* Market Cards */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {filteredMarkets.map((market) => (
          <MarketCard
            key={market.id}
            market={market}
            restQuote={restQuoteFor(quotes, homeMarketCode(market))}
            clock={clock}
          />
        ))}

      </div>
      {filteredMarkets.length === 0 && <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">No markets available in this category.</div>}

      <p className="mt-3 text-xs text-slate-500">
        Prices use verified market observations. Displayed snapshots may be delayed; charts appear only when price history is available.
      </p>

    </section>
  );
}
