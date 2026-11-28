
"use client";

import { useState } from "react";

import {
  ArrowLeft,
  ArrowRight,
  CirclePlay,
  Sparkles,
} from "lucide-react";

import HowToPlayNavigation from
  "@/components/home/HowToPlayNavigation";

import HowToPlayContent from
  "@/components/home/HowToPlayContent";

import { howToPlaySteps } from "@/config/howToPlay";

export default function HowToPlay() {
  const [activeStep, setActiveStep] = useState(0);

  const totalSteps = howToPlaySteps.length;

  const isFirstStep = activeStep === 0;

  const isLastStep = activeStep === totalSteps - 1;

  const progress =
    ((activeStep + 1) / totalSteps) * 100;

  const handlePrevious = () => {
    setActiveStep((previous) =>
      Math.max(0, previous - 1)
    );
  };

  const handleNext = () => {
    setActiveStep((previous) =>
      Math.min(totalSteps - 1, previous + 1)
    );
  };

  return (
    <section
      id="how-to-play"
      aria-labelledby="how-to-play-heading"
      className="w-full scroll-mt-24"
    >
      <div className="relative isolate overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:p-10">

        {/* Decorative Background */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-emerald-100/40 blur-[100px]"
        />

        {/* Section Header */}

        <div className="mb-8">

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-[#EAF9F2] px-3 py-1.5">

            <Sparkles
              size={14}
              className="text-[#00865D]"
            />

            <span className="text-[10px] font-bold uppercase tracking-wider text-[#00865D] sm:text-xs">
              The MarketPe Experience
            </span>

          </div>

          <h2
            id="how-to-play-heading"
            className="text-3xl font-bold tracking-tight text-[#081C2C] sm:text-4xl lg:text-5xl"
          >
            Learn. Predict.{" "}

            <span className="text-[#00865D]">
              Progress.
            </span>
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Everything starts with a prediction.
            Discover how MarketPe works in four
            simple steps.
          </p>

        </div>

        {/* Interactive Guide */}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8">

          {/* Left Navigation */}

          <div className="flex flex-col">

            <div className="mb-4 flex items-center gap-2">

              <CirclePlay
                size={19}
                className="text-[#00865D]"
              />

              <h3 className="text-sm font-bold text-[#081C2C]">
                How to Play
              </h3>

            </div>

            <HowToPlayNavigation
              activeStep={activeStep}
              onStepChange={setActiveStep}
            />

            {/* Progress Bar */}

            <div className="mt-6">

              <div className="mb-2 flex items-center justify-between">

                <span className="text-xs font-medium text-slate-500">
                  Guide progress
                </span>

                <span className="text-xs font-bold text-[#00865D]">
                  {progress}%
                </span>

              </div>

              <div
                role="progressbar"
                aria-label="Guide progress"
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 overflow-hidden rounded-full bg-slate-100"
              >
                <div
                  className="h-full rounded-full bg-[#00BF83] transition-all duration-500 motion-reduce:transition-none"
                  style={{
                    width: `${progress}%`,
                  }}
                />
              </div>

            </div>

          </div>

          {/* Right Interactive Panel */}

          <HowToPlayContent
            activeStep={activeStep}
            onStepChange={setActiveStep}
          />

        </div>

        {/* Bottom Navigation */}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">

          <div className="flex items-center gap-3">

            <button
              type="button"
              aria-label="Previous step"
              disabled={isFirstStep}
              onClick={handlePrevious}
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-[#00865D] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft size={19} />
            </button>

            <span className="text-sm text-slate-500">
              Step{" "}

              <span className="font-bold text-[#081C2C]">
                {activeStep + 1}
              </span>

              {" "}of {totalSteps}
            </span>

          </div>

          {isLastStep ? (
            <a
              href="#contests"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00BF83] px-5 py-3 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00D695]"
            >
              Explore Contests

              <ArrowRight size={18} />
            </a>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#00BF83] px-5 py-3 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00D695]"
            >
              Next Step

              <ArrowRight size={18} />
            </button>
          )}

        </div>

      </div>
    </section>
  );
}
