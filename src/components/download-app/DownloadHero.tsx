
"use client";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  ChartCandlestick,
  Smartphone,
} from "lucide-react";

import DownloadHeroGraphics from
  "@/components/download-app/DownloadHeroGraphics";

import {
  appDownloadConfig,
} from "@/config/app-download";

export default function DownloadHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="download-hero-title"
      className="relative isolate overflow-hidden px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-20 lg:pb-36 lg:pt-24"
    >
      {/* Financial Market Graphics */}

      <DownloadHeroGraphics />

      {/* Hero Content */}

      <motion.div
        initial={
          reduceMotion
            ? false
            : { opacity: 0, y: 24 }
        }
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.65,
          ease: "easeOut",
        }}
        className="relative z-10 mx-auto flex max-w-4xl flex-col items-center text-center"
      >
        {/* MarketPe Branding */}

        <div className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#062B36] px-4 py-2.5 shadow-xl shadow-[#062B36]/10 sm:px-5 sm:py-3">

          <ChartCandlestick
            size={30}
            strokeWidth={2.3}
            className="text-[#00BF83]"
            aria-hidden="true"
          />

          <span
            className="text-2xl font-black tracking-tight text-white sm:text-3xl"
            style={{
              fontFamily: "Arial, sans-serif",
            }}
          >
            MARKET
            <span className="text-[#00BF83]">
              PE
            </span>
          </span>

        </div>

        {/* Main Heading */}

        <h1
          id="download-hero-title"
          className="mt-7 text-[38px] font-black leading-[1.08] tracking-[-0.045em] text-[#062B36] sm:text-6xl lg:text-[76px]"
        >
          Download the

          <span className="mt-1 block">
            MarketPe App!
          </span>

        </h1>

        {/* Tagline */}

        <p className="mt-5 text-xl font-semibold tracking-tight text-[#064E3B] sm:text-3xl lg:text-4xl">
          {appDownloadConfig.tagline}
        </p>

        {/* Description */}

        <p className="mt-4 max-w-lg text-sm leading-7 text-[#064E3B] sm:text-base">
          {appDownloadConfig.description}
        </p>

        {/* Platform Availability */}

        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/25 px-4 py-2 text-xs font-semibold text-[#064E3B] backdrop-blur-sm sm:text-sm">

          <Smartphone
            size={17}
            aria-hidden="true"
          />

          Android &amp; iOS Access

        </div>

      </motion.div>

    </section>
  );
}
