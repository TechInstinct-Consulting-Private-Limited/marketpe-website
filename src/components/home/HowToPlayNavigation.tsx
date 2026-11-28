
"use client";

import { ChevronRight } from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { howToPlaySteps } from "@/config/howToPlay";

interface HowToPlayNavigationProps {
  activeStep: number;
  onStepChange: (index: number) => void;
}

export default function HowToPlayNavigation({
  activeStep,
  onStepChange,
}: HowToPlayNavigationProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="group"
      aria-label="How to play steps"
      className="flex flex-col gap-3"
    >
      {howToPlaySteps.map((step, index) => {
        const isActive = activeStep === index;

        return (
          <button
            key={step.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onStepChange(index)}
            className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#00865D] ${
              isActive
                ? "border-[#00BF83] bg-[#EAF9F2]"
                : "border-slate-200 bg-white hover:border-emerald-200 hover:bg-slate-50"
            }`}
          >
            {/* Active Indicator */}

            {isActive && (
              <motion.div
                layoutId={
                  reduceMotion
                    ? undefined
                    : "how-to-play-active-indicator"
                }
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 30,
                }}
                className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-[#00BF83]"
              />
            )}

            {/* Step Number */}

            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-colors ${
                isActive
                  ? "bg-[#00BF83] text-[#062B36]"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {step.step}
            </div>

            {/* Step Information */}

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-[#081C2C] sm:text-base">
                {step.title}
              </h3>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {step.shortDescription}
              </p>
            </div>

            {/* Navigation Arrow */}

            <ChevronRight
              size={19}
              aria-hidden="true"
              className={`shrink-0 transition-transform group-hover:translate-x-1 motion-reduce:transform-none ${
                isActive
                  ? "text-[#00865D]"
                  : "text-slate-400"
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
