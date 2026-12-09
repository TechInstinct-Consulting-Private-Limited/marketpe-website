
"use client";

import Image from "next/image";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Trophy,
  ChartNoAxesCombined,
  Pause,
  Play,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import { banners } from "@/config/banners";

const candles = [
  { x: 25, y: 145, height: 35, color: "#00BF83" },
  { x: 65, y: 120, height: 45, color: "#00BF83" },
  { x: 105, y: 135, height: 30, color: "#FF9428" },
  { x: 145, y: 85, height: 55, color: "#00BF83" },
  { x: 185, y: 100, height: 30, color: "#FF9428" },
  { x: 225, y: 55, height: 50, color: "#00BF83" },
  { x: 265, y: 30, height: 45, color: "#00BF83" },
  { x: 305, y: 15, height: 35, color: "#00BF83" },
];

function MarketGraphic() {
  return (
    <svg
      viewBox="0 0 340 220"
      className="h-full w-full"
      aria-hidden="true"
    >
      {[20, 65, 110, 155, 200].map((y) => (
        <line
          key={`horizontal-${y}`}
          x1="0"
          y1={y}
          x2="340"
          y2={y}
          stroke="white"
          opacity="0.08"
        />
      ))}

      {[25, 85, 145, 205, 265, 325].map((x) => (
        <line
          key={`vertical-${x}`}
          x1={x}
          y1="0"
          x2={x}
          y2="220"
          stroke="white"
          opacity="0.08"
        />
      ))}

      {candles.map((candle) => (
        <g key={candle.x}>
          <line
            x1={candle.x}
            x2={candle.x}
            y1={candle.y - 12}
            y2={candle.y + candle.height + 12}
            stroke={candle.color}
            strokeWidth="2"
          />

          <rect
            x={candle.x - 9}
            y={candle.y}
            width="18"
            height={candle.height}
            rx="3"
            fill={candle.color}
          />
        </g>
      ))}
    </svg>
  );
}

export default function BannerCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const reduceMotion = useReducedMotion();

  const banner = banners[activeIndex];

  const nextSlide = () => {
    setActiveIndex(
      (previous) => (previous + 1) % banners.length
    );
  };

  const previousSlide = () => {
    setActiveIndex(
      (previous) =>
        (previous - 1 + banners.length) % banners.length
    );
  };

  useEffect(() => {
    if (paused || hovered || focused || reduceMotion) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex(
        (previous) => (previous + 1) % banners.length
      );
    }, 5000);

    return () => window.clearInterval(interval);
  }, [paused, hovered, focused, reduceMotion, activeIndex]);

  return (
    <section
      aria-label="MarketPe promotional banners"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      className="relative w-full overflow-hidden rounded-2xl"
      style={{ backgroundColor: banner.background }}
    >
<AnimatePresence mode="wait" initial={false}>
  <motion.div
    key={banner.id}
    initial={{
      opacity: 0,
      x: reduceMotion ? 0 : 15,
    }}
    animate={{
      opacity: 1,
      x: 0,
    }}
    exit={{
      opacity: 0,
      x: reduceMotion ? 0 : -15,
    }}
    transition={{
      duration: reduceMotion ? 0 : 0.25,
    }}
      className={
        banner.type === "image"
          ? "relative aspect-[1170/1280] w-full overflow-hidden md:aspect-auto md:h-[340px]"
          : "relative grid h-[460px] grid-cols-1 items-center overflow-hidden px-6 pb-16 pt-8 sm:px-10 md:h-[340px] md:grid-cols-2 lg:px-16"
      }
  >
    {banner.type === "image" && banner.image ? (
      /* Image Banner */

<a
  href={banner.href}
  aria-label={banner.buttonText}
  className="relative block h-full w-full overflow-hidden"
>
  {/* Desktop Banner */}
  <div className="relative hidden h-full w-full md:block">
    <Image
      src={banner.image}
      alt={banner.imageAlt || banner.title}
      fill
      sizes="(min-width: 768px) 100vw, 1px"
      priority={banner.id === 1}
      className="object-cover object-center"
    />
  </div>

{/* Mobile Banner */}
<div className="absolute inset-0 md:hidden">
  <Image
    src={banner.mobileImage || banner.image}
    alt={banner.imageAlt || banner.title}
    fill
    sizes="(max-width: 767px) 100vw, 1px"
    priority={banner.id === 1}
    className="object-cover object-center"
  />
</div>
</a>
    ) : (
      <>
        {/* Decorative Background */}

        <div
          className="pointer-events-none absolute -right-20 -top-32 h-[400px] w-[400px] rounded-full opacity-10 blur-3xl"
          style={{
            backgroundColor: banner.accent,
          }}
        />

        {/* Banner Content */}

        <div className="relative z-10">
          <p
            className="mb-4 text-[11px] font-bold tracking-[0.18em] sm:text-xs"
            style={{
              color: banner.accent,
            }}
          >
            {banner.tag}
          </p>

          <h2
            className="text-[32px] font-black leading-[1.08] tracking-tight text-white sm:text-[42px] lg:text-[52px]"
            style={{
              fontFamily: "Arial, Helvetica, sans-serif",
            }}
          >
            {banner.title}

            <span
              className="block"
              style={{
                color: banner.accent,
              }}
            >
              {banner.subtitle}
            </span>
          </h2>

          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            {banner.description}
          </p>

          <a
            href={banner.href}
            className="mt-6 inline-flex items-center gap-3 rounded-lg px-5 py-3 text-sm font-bold text-[#062B36] transition-opacity hover:opacity-90"
            style={{
              backgroundColor: banner.accent,
            }}
          >
            {banner.buttonText}

            <ArrowRight size={18} />
          </a>
        </div>

        {/* Banner Graphic */}

        <div className="relative mx-auto mt-6 flex h-[150px] w-full max-w-[440px] items-center justify-center md:mt-0 md:h-[230px]">
          {banner.type === "market" && (
            <MarketGraphic />
          )}

          {banner.type === "contest" && (
            <div
              className="flex h-36 w-36 items-center justify-center rounded-full border md:h-48 md:w-48"
              style={{
                borderColor: `${banner.accent}30`,
                backgroundColor: `${banner.accent}12`,
              }}
            >
              <Trophy
                size={100}
                strokeWidth={1.4}
                style={{
                  color: banner.accent,
                }}
                aria-hidden="true"
              />
            </div>
          )}

          {banner.type === "insights" && (
            <div
              className="flex h-36 w-36 items-center justify-center rounded-full border md:h-48 md:w-48"
              style={{
                borderColor: `${banner.accent}30`,
                backgroundColor: `${banner.accent}12`,
              }}
            >
              <ChartNoAxesCombined
                size={100}
                strokeWidth={1.5}
                style={{
                  color: banner.accent,
                }}
                aria-hidden="true"
              />
            </div>
          )}
        </div>
      </>
    )}
  </motion.div>
</AnimatePresence>

      {/* Previous Button */}
      <button
        type="button"
        aria-label="Previous banner"
        onClick={previousSlide}
        className="absolute left-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 lg:flex"
      >
        <ChevronLeft size={22} />
      </button>

      {/* Next Button */}
      <button
        type="button"
        aria-label="Next banner"
        onClick={nextSlide}
        className="absolute right-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 lg:flex"
      >
        <ChevronRight size={22} />
      </button>

      {/* Pagination Dots */}
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1">
        {banners.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Show banner ${index + 1}`}
            aria-current={activeIndex === index ? "true" : undefined}
            onClick={() => setActiveIndex(index)}
            className="flex h-8 items-center justify-center px-1"
          >
            <span
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: activeIndex === index ? 24 : 8,
                backgroundColor:
                  activeIndex === index
                    ? banner.accent
                    : "rgba(255,255,255,0.35)",
              }}
            />
          </button>
        ))}
      </div>

      {/* Pause / Play */}
      {!reduceMotion && (
        <button
          type="button"
          aria-label={paused ? "Play carousel" : "Pause carousel"}
          onClick={() => setPaused((previous) => !previous)}
          className="absolute bottom-4 right-4 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
        </button>
      )}
    </section>
  );
}
