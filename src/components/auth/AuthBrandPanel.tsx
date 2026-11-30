
"use client";

import Link from "next/link";

import {
  ChartCandlestick,
  Target,
  Trophy,
  Sparkles,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

const features = [
  {
    icon: ChartCandlestick,
    title: "Explore the markets",
    color: "#00BF83",
  },
  {
    icon: Target,
    title: "Make your predictions",
    color: "#60A5FA",
  },
  {
    icon: Trophy,
    title: "Track your performance",
    color: "#FFCB66",
  },
];

const candles = [
  { x: 24, y: 140, height: 25, positive: true },
  { x: 67, y: 110, height: 35, positive: true },
  { x: 110, y: 130, height: 24, positive: false },
  { x: 153, y: 80, height: 42, positive: true },
  { x: 196, y: 95, height: 28, positive: false },
  { x: 239, y: 55, height: 38, positive: true },
  { x: 282, y: 73, height: 27, positive: false },
  { x: 325, y: 32, height: 42, positive: true },
  { x: 368, y: 47, height: 25, positive: false },
  { x: 411, y: 15, height: 40, positive: true },
];

export default function AuthBrandPanel() {
  const reduceMotion = useReducedMotion();

  return (
    <aside className="relative isolate flex h-full min-h-[700px] flex-col justify-between overflow-hidden bg-[#062B36] p-8 xl:p-12">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-[#00BF83]/10 blur-[100px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -left-24 -z-10 h-96 w-96 rounded-full bg-blue-500/10 blur-[100px]"
      />

      <Link
        href="/"
        aria-label="MarketPe Home"
        className="inline-flex w-fit items-center gap-2"
      >
        <ChartCandlestick
          size={34}
          strokeWidth={2.2}
          className="text-[#00BF83]"
        />

        <span
          className="text-[28px] font-black tracking-tight text-white"
          style={{ fontFamily: "Arial, sans-serif" }}
        >
          MARKET
          <span className="text-[#00BF83]">PE</span>
        </span>
      </Link>

      <div className="my-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-2">
          <Sparkles
            size={14}
            className="text-[#00BF83]"
          />

          <span className="text-[10px] font-bold uppercase tracking-widest text-[#7DE8C7]">
            Your Market Journey
          </span>
        </div>

        <h2 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-white xl:text-5xl">
          Your Market.

          <span className="block">
            Your Prediction.
          </span>

          <span className="block text-[#00BF83]">
            Your Progress.
          </span>
        </h2>

        <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
          Explore markets, test your knowledge
          and track your prediction performance.
        </p>

        <div
          aria-hidden="true"
          className="relative my-8 w-full overflow-hidden"
        >
          <svg
            viewBox="0 0 440 190"
            className="h-auto w-full"
            fill="none"
          >
            <defs>
              <linearGradient
                id="auth-chart-gradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor="#00BF83"
                  stopOpacity="0.18"
                />

                <stop
                  offset="100%"
                  stopColor="#00BF83"
                  stopOpacity="0"
                />
              </linearGradient>
            </defs>

            {Array.from({ length: 5 }).map((_, index) => (
              <line
                key={`h-${index}`}
                x1="0"
                x2="440"
                y1={20 + index * 40}
                y2={20 + index * 40}
                stroke="white"
                strokeOpacity="0.07"
              />
            ))}

            {Array.from({ length: 11 }).map((_, index) => (
              <line
                key={`v-${index}`}
                x1={20 + index * 40}
                x2={20 + index * 40}
                y1="0"
                y2="190"
                stroke="white"
                strokeOpacity="0.05"
              />
            ))}

            <path
              d="M0 170 L40 140 L80 153 L120 95 L160 110 L200 80 L240 100 L280 45 L320 65 L360 20 L400 30 L440 5 L440 190 L0 190 Z"
              fill="url(#auth-chart-gradient)"
            />

            {candles.map((candle, index) => {
              const color = candle.positive
                ? "#00BF83"
                : "#FF9428";

              return (
                <motion.g
                  key={candle.x}
                  initial={{
                    opacity: reduceMotion ? 1 : 0,
                    y: reduceMotion ? 0 : 15,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.5,
                    delay: reduceMotion ? 0 : index * 0.07,
                  }}
                >
                  <line
                    x1={candle.x}
                    x2={candle.x}
                    y1={candle.y - 12}
                    y2={candle.y + candle.height + 12}
                    stroke={color}
                    strokeWidth="2"
                  />

                  <rect
                    x={candle.x - 9}
                    y={candle.y}
                    width="18"
                    height={candle.height}
                    rx="3"
                    fill={color}
                  />
                </motion.g>
              );
            })}
          </svg>
        </div>

        <div className="flex flex-col gap-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <div
                key={feature.title}
                className="flex items-center gap-3"
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor: `${feature.color}15`,
                    color: feature.color,
                  }}
                >
                  <Icon size={20} strokeWidth={1.8} />
                </div>

                <span className="text-sm font-medium text-slate-200">
                  {feature.title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-white/10 pt-5">
        <p className="text-xs tracking-wide text-slate-400">
          Explore. Predict. Progress.
        </p>
      </div>
    </aside>
  );
}
