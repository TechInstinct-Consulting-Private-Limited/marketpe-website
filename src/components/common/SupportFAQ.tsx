
"use client";

import { useId, useState } from "react";

import { Plus, Minus } from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

interface FAQItem {
  question: string;
  answer: string;
}

interface SupportFAQProps {
  faqs: FAQItem[];
}

export default function SupportFAQ({
  faqs,
}: SupportFAQProps) {
  const [activeIndex, setActiveIndex] =
    useState<number | null>(0);

  const reduceMotion = useReducedMotion();

  const uniqueId = useId();

  return (
    <div className="flex flex-col gap-3">

      {faqs.map((faq, index) => {
        const isOpen = activeIndex === index;

        const answerId =
          `${uniqueId}-answer-${index}`;

        return (
          <div
            key={faq.question}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            {/* FAQ Question */}

            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={answerId}
              onClick={() =>
                setActiveIndex(
                  isOpen ? null : index
                )
              }
              className="flex w-full items-center justify-between gap-3 p-3 text-left focus-visible:outline-2 focus-visible:outline-[#00865D]"
            >
              <span className="text-xs font-semibold leading-relaxed text-[#081C2C] sm:text-sm">
                {faq.question}
              </span>

              {isOpen ? (
                <Minus
                  size={17}
                  className="shrink-0 text-[#00865D]"
                />
              ) : (
                <Plus
                  size={17}
                  className="shrink-0 text-slate-400"
                />
              )}

            </button>

            {/* FAQ Answer */}

            <div id={answerId}>

              <AnimatePresence initial={false}>

                {isOpen && (
                  <motion.div
                    initial={{
                      height: 0,
                      opacity: 0,
                    }}
                    animate={{
                      height: "auto",
                      opacity: 1,
                    }}
                    exit={{
                      height: 0,
                      opacity: 0,
                    }}
                    transition={{
                      duration:
                        reduceMotion ? 0 : 0.2,
                    }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-slate-100 px-3 py-3">

                      <p className="text-xs leading-6 text-slate-500">
                        {faq.answer}
                      </p>

                    </div>

                  </motion.div>
                )}

              </AnimatePresence>

            </div>

          </div>
        );
      })}

    </div>
  );
}
