
"use client";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import HowToPlayIllustration from
  "@/components/home/HowToPlayIllustration";

import { howToPlaySteps } from "@/config/howToPlay";

interface HowToPlayContentProps {
  activeStep: number;
  onStepChange: (index: number) => void;
}

export default function HowToPlayContent({
  activeStep,
  onStepChange,
}: HowToPlayContentProps) {
  const reduceMotion = useReducedMotion();

  const step = howToPlaySteps[activeStep];

  return (
    <div className="relative isolate flex min-h-[380px] flex-col overflow-hidden rounded-2xl border border-[#DCECE4] bg-[#F4FAF7] p-5 sm:p-7">

      {/* Subtle Grid Background */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,134,93,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0,134,93,0.045) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Panel Header */}

      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 sm:text-xs">
          Your Market Journey
        </span>

        <span className="rounded-lg border border-emerald-100 bg-white px-3 py-1.5 text-xs font-bold text-[#00865D]">
          {step.step} / 04
        </span>
      </div>

      {/* Animated Content */}

      <div
        aria-live="polite"
        className="flex flex-1 flex-col justify-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step.id}
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 12,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -12,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="flex flex-col items-center text-center"
          >
            <HowToPlayIllustration step={step} />

            <span
              className="text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: step.color }}
            >
              {step.label}
            </span>

            <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#081C2C] sm:text-3xl">
              {step.title}
            </h3>

            <p className="mt-3 max-w-md text-sm leading-7 text-slate-600">
              {step.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Pagination Dots */}

      <div className="mt-5 flex items-center justify-center gap-1">
        {howToPlaySteps.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Go to step ${index + 1}`}
            aria-pressed={activeStep === index}
            onClick={() => onStepChange(index)}
            className="flex h-8 min-w-8 items-center justify-center rounded-md focus-visible:outline-2 focus-visible:outline-[#00865D]"
          >
            <span
              className={`h-2 rounded-full transition-all ${
                activeStep === index
                  ? "w-7 bg-[#00BF83]"
                  : "w-2 bg-slate-300 hover:bg-slate-400"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
