
import Link from "next/link";
import {
  ChartCandlestick,
  ChevronRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import { instrumentConfig } from "@/config/dashboard";
import { routes } from "@/config/routes";

import type { DashboardMarket } from "@/types/dashboard";

interface DashboardMarketWatchProps {
  markets: DashboardMarket[];
}

function MarketSparkline({
  data,
  positive,
}: {
  data: number[];
  positive: boolean;
}) {
  if (data.length < 2) return null;

  const width = 80;
  const height = 32;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((value, index) => {
      const x =
        2 + (index / (data.length - 1)) * (width - 4);

      const y =
        height -
        3 -
        ((value - min) / range) * (height - 6);

      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-8 w-12 shrink-0 sm:w-16"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={positive ? "#00BF83" : "#EF4444"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardMarketWatch({
  markets,
}: DashboardMarketWatchProps) {
  return (
    <section className="h-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      <div className="flex flex-wrap items-center justify-between gap-3">

        <div className="flex items-center gap-2.5">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E0F8EE] text-[#00865D]">
            <ChartCandlestick size={21} />
          </div>

          <div>
            <h2 className="text-base font-bold text-[#081C2C]">
              Market Watch
            </h2>

            <p className="text-xs text-slate-500">
              Explore market movements
            </p>
          </div>

        </div>

        <Link
          href={routes.markets}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#00865D] hover:underline"
        >
          View All
          <ChevronRight size={14} />
        </Link>

      </div>

      <div className="mt-4 divide-y divide-slate-100">

        {markets.map((market) => {
          const config =
            instrumentConfig[market.instrument];

          const Icon = config.icon;

          const positive = market.change >= 0;

          const TrendIcon =
            positive ? TrendingUp : TrendingDown;

          const price = new Intl.NumberFormat(
            market.instrument === "crypto"
              ? "en-US"
              : "en-IN",
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          ).format(market.price);

          return (
            <Link
              key={market.id}
              href={routes.markets}
              className="group flex min-w-0 items-center gap-2 rounded-lg py-4 transition-colors hover:bg-[#F8FAFC]"
            >

              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: config.background,
                  color: config.color,
                }}
              >
                <Icon size={19} />
              </div>

              <div className="min-w-0 flex-1">

                <h3 className="break-words text-xs font-bold text-[#081C2C]">
                  {market.name}
                </h3>

                <p className="mt-1 text-[10px] text-slate-500">
                  {market.symbol}
                </p>

              </div>

              <div className="hidden min-[360px]:block">
                <MarketSparkline
                  data={market.chartData}
                  positive={positive}
                />
              </div>

              <div className="shrink-0 text-right">

                <p className="text-xs font-bold text-[#081C2C] tabular-nums">
                  {market.instrument === "crypto"
                    ? "$"
                    : ""}
                  {price}
                </p>

                <p
                  className={`mt-1 flex items-center justify-end gap-1 text-[11px] font-semibold tabular-nums ${
                    positive
                      ? "text-[#00865D]"
                      : "text-[#DC2626]"
                  }`}
                >
                  <TrendIcon size={12} />

                  {positive ? "+" : ""}
                  {market.change.toFixed(2)}%
                </p>

              </div>

            </Link>
          );
        })}

      </div>

      <div className="mt-2 flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2.5">

        <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />

        <p className="text-[10px] text-slate-500">
          Illustrative market prices. Not live data.
        </p>

      </div>

    </section>
  );
}
