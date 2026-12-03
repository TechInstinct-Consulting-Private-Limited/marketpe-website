
"use client";

import {
  motion,
  useReducedMotion,
} from "motion/react";

const candles = [
  { x: 25, y: 205, height: 65 },
  { x: 70, y: 165, height: 75 },
  { x: 115, y: 190, height: 48 },
  { x: 160, y: 110, height: 85 },
  { x: 205, y: 135, height: 50 },
  { x: 250, y: 65, height: 95 },
  { x: 295, y: 25, height: 90 },
];

interface CandleGroupProps {
  side: "left" | "right";
}

function CandleGroup({
  side,
}: CandleGroupProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={false}
      animate={
        reduceMotion
          ? { y: 0 }
          : { y: [0, -12, 0] }
      }
      transition={
        reduceMotion
          ? { duration: 0 }
          : {
              duration: side === "left" ? 7 : 9,
              repeat: Infinity,
              ease: "easeInOut",
            }
      }
      className={`absolute bottom-0 w-[42%] max-w-[450px] opacity-30 sm:opacity-55 ${
        side === "left"
          ? "-left-16 lg:left-0"
          : "-right-16 lg:right-0"
      }`}
    >
      <svg
        viewBox="0 0 340 320"
        fill="none"
        className="h-auto w-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={`candle-gradient-${side}`}
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stopColor="#D9FFF0"
            />

            <stop
              offset="100%"
              stopColor="#078C68"
            />
          </linearGradient>
        </defs>

        {candles.map((candle, index) => (
          <motion.g
            key={candle.x}
            initial={false}
            animate={
              reduceMotion
                ? { opacity: 0.9 }
                : {
                    opacity: [0.55, 1, 0.55],
                  }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : {
                    duration: 4,
                    delay: index * 0.35,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
          >
            <line
              x1={candle.x}
              x2={candle.x}
              y1={candle.y - 20}
              y2={candle.y + candle.height + 20}
              stroke="#D1FAE5"
              strokeWidth="3"
              strokeLinecap="round"
            />

            <rect
              x={candle.x - 12}
              y={candle.y}
              width="24"
              height={candle.height}
              rx="5"
              fill={`url(#candle-gradient-${side})`}
              stroke="#FFFFFF"
              strokeOpacity="0.25"
            />
          </motion.g>
        ))}

        <path
          d="M0 270 L40 225 L85 240 L130 170 L175 190 L220 100 L270 120 L340 25"
          stroke="#D9FFF0"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="7 10"
          opacity="0.65"
        />
      </svg>
    </motion.div>
  );
}

export default function DownloadHeroGraphics() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Background Glow */}

      <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#A8FFE0]/35 blur-[100px]" />

      {/* Grid Pattern */}

      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "linear-gradient(#FFFFFF 1px, transparent 1px), linear-gradient(90deg, #FFFFFF 1px, transparent 1px)",

          backgroundSize: "55px 55px",
        }}
      />

      {/* Decorative Rings */}

      <div className="absolute left-1/2 top-1/2 h-[320px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" />

      <div className="absolute left-1/2 top-1/2 h-[440px] w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />

      <div className="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" />

      {/* Floating Candlesticks */}

      <CandleGroup side="left" />

      <CandleGroup side="right" />

      {/* Decorative Particles */}

      <div className="absolute left-[15%] top-[18%] h-3 w-3 rounded-full bg-white/60 blur-[1px]" />

      <div className="absolute right-[20%] top-[24%] h-2 w-2 rounded-full bg-white/70" />

      <div className="absolute bottom-[20%] left-[28%] h-2 w-2 rounded-full bg-white/50" />

      <div className="absolute bottom-[30%] right-[12%] h-4 w-4 rounded-full bg-white/30 blur-[2px]" />

    </div>
  );
}
