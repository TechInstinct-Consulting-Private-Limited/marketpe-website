
import Link from "next/link";

import {
  ChartCandlestick,
  ArrowUpRight,
} from "lucide-react";

export default function FooterBrand() {
  const candles = [
    { x: 18, y: 100, height: 30, positive: true },
    { x: 48, y: 82, height: 36, positive: true },
    { x: 78, y: 105, height: 28, positive: false },
    { x: 108, y: 65, height: 42, positive: true },
    { x: 138, y: 78, height: 25, positive: false },
    { x: 168, y: 42, height: 44, positive: true },
    { x: 198, y: 20, height: 48, positive: true },
  ];

  return (
    <div className="relative isolate flex h-full min-h-[280px] flex-col justify-between overflow-hidden rounded-2xl border border-emerald-400/15 bg-[#102C35] p-5 sm:p-7 lg:p-8">

      {/* Decorative Glow */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 -z-10 h-72 w-72 rounded-full bg-[#00BF83]/10 blur-[90px]"
      />

      {/* Decorative Market Graphic */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 -z-10 w-[65%] opacity-15 sm:w-[48%] sm:opacity-50"
      >
        <svg
          viewBox="0 0 240 180"
          className="h-auto w-full"
          fill="none"
        >
          {[0, 1, 2, 3, 4].map((index) => (
            <line
              key={index}
              x1="0"
              x2="240"
              y1={20 + index * 35}
              y2={20 + index * 35}
              stroke="white"
              strokeOpacity="0.08"
            />
          ))}

          {candles.map((candle) => {
            const color = candle.positive
              ? "#00BF83"
              : "#FF9428";

            return (
              <g key={candle.x}>
                <line
                  x1={candle.x}
                  x2={candle.x}
                  y1={candle.y - 12}
                  y2={candle.y + candle.height + 12}
                  stroke={color}
                  strokeWidth="2"
                />

                <rect
                  x={candle.x - 8}
                  y={candle.y}
                  width="16"
                  height={candle.height}
                  rx="3"
                  fill={color}
                />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Brand Logo */}

      <Link
        href="/"
        aria-label="MarketPe Home"
        className="inline-flex w-fit items-center gap-2"
      >
        <ChartCandlestick
          size={32}
          strokeWidth={2.2}
          className="text-[#00BF83]"
          aria-hidden="true"
        />

        <span
          className="text-[27px] font-black tracking-tight text-white"
          style={{
            fontFamily: "Arial, sans-serif",
          }}
        >
          MARKET
          <span className="text-[#00BF83]">
            PE
          </span>
        </span>
      </Link>

      {/* Brand Content */}

      <div className="mt-7">

        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
          Think. Predict.

          <span className="block text-[#00BF83]">
            Progress.
          </span>
        </h2>

        <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
          A smarter way to explore markets,
          test your knowledge and track your
          prediction performance.
        </p>

        <Link
          href="/#contests"
          className="group mt-6 inline-flex items-center gap-2 rounded-lg border border-[#00BF83]/30 bg-[#00BF83]/10 px-4 py-2.5 text-xs font-semibold text-[#7DE8C7] transition-colors hover:bg-[#00BF83]/20"
        >
          Explore Contests

          <ArrowUpRight
            size={16}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none"
          />
        </Link>

      </div>
    </div>
  );
}
