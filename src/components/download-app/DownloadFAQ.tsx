
"use client";

import { useState } from "react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import {
  MessageCircleQuestion,
  Plus,
  Headset,
  ArrowUpRight,
} from "lucide-react";

import {
  downloadFAQs,
} from "@/config/download-faq";

import type {
  AppPlatform,
} from "@/config/app-download";

import { openSupport } from "@/lib/support";

interface DownloadFAQProps {
  platform: AppPlatform;
}

export default function DownloadFAQ({
  platform,
}: DownloadFAQProps) {
  const reduceMotion = useReducedMotion();

  const visibleFAQs = downloadFAQs.filter(
    (item) =>
      item.platform === "all" ||
      item.platform === platform
  );

  const [openId, setOpenId] =
    useState<string | null>(
      visibleFAQs[0]?.id ?? null
    );

  function toggleFAQ(id: string) {
    setOpenId((current) =>
      current === id ? null : id
    );
  }

  return (
    <section
      aria-labelledby="download-faq-title"
      className="relative isolate overflow-hidden rounded-[24px] border border-white/70 bg-white p-5 shadow-[0_15px_50px_rgba(6,43,54,0.10)] sm:rounded-[28px] sm:p-8 lg:p-12"
    >

      {/* Section Heading */}

      <div className="mx-auto max-w-2xl text-center">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-100 bg-[#EAF9F3]">

          <MessageCircleQuestion
            size={28}
            strokeWidth={1.8}
            className="text-[#059669]"
            aria-hidden="true"
          />

        </div>

        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-[#059669]">
          Need answers?
        </p>

        <h2
          id="download-faq-title"
          className="mt-3 text-3xl font-extrabold tracking-tight text-[#062B36] sm:text-4xl"
        >
          Frequently Asked

          <span className="text-[#059669]">
            {" "}Questions
          </span>

        </h2>

        <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
          Everything you need to know about
          installing and getting started
          with MarketPe.
        </p>

      </div>

      {/* FAQ Accordion */}

      <div className="mx-auto mt-8 flex max-w-4xl flex-col gap-3 sm:mt-10">

        {visibleFAQs.map((item) => {
          const isOpen =
            openId === item.id;

          const buttonId =
            `download-faq-button-${item.id}`;

          const panelId =
            `download-faq-panel-${item.id}`;

          return (
            <div
              key={item.id}
              className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${
                isOpen
                  ? "border-emerald-200 bg-[#F0FBF6]"
                  : "border-slate-200 bg-white hover:border-emerald-200"
              }`}
            >

              {/* Question */}

              <h3>

                <button
                  id={buttonId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() =>
                    toggleFAQ(item.id)
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-4 py-5 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#059669] sm:px-6"
                >

                  <span
                    className={`text-sm font-semibold leading-6 sm:text-base ${
                      isOpen
                        ? "text-[#047857]"
                        : "text-[#081C2C]"
                    }`}
                  >
                    {item.question}
                  </span>

                  <motion.span
                    initial={false}
                    animate={{
                      rotate: isOpen
                        ? 45
                        : 0,
                    }}
                    transition={{
                      duration:
                        reduceMotion
                          ? 0
                          : 0.2,
                    }}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                      isOpen
                        ? "bg-[#059669] text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >

                    <Plus
                      size={19}
                      aria-hidden="true"
                    />

                  </motion.span>

                </button>

              </h3>

              {/* Answer */}

              <div
                id={panelId}
                aria-labelledby={buttonId}
                aria-hidden={!isOpen}
              >

                <AnimatePresence
                  initial={false}
                >

                  {isOpen && (
                    <motion.div
                      initial={
                        reduceMotion
                          ? false
                          : {
                              height: 0,
                              opacity: 0,
                            }
                      }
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
                          reduceMotion
                            ? 0
                            : 0.25,

                        ease: "easeInOut",
                      }}
                      className="overflow-hidden"
                    >

                      <div className="px-4 pb-5 sm:px-6 sm:pb-6">

                        <div className="mb-4 h-px bg-emerald-200/70" />

                        <p className="text-sm leading-7 text-slate-600">
                          {item.answer}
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

      {/* Support Banner */}

      <div className="relative isolate mx-auto mt-8 max-w-4xl overflow-hidden rounded-2xl bg-[#062B36] p-5 sm:mt-10 sm:p-7">

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 -z-10 h-64 w-64 rounded-full bg-[#00BF83]/15 blur-[80px]"
        />

        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex min-w-0 items-start gap-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-[#00BF83]/10">

              <Headset
                size={26}
                className="text-[#00BF83]"
                aria-hidden="true"
              />

            </div>

            <div>

              <h3 className="text-lg font-bold text-white sm:text-xl">
                Still need help?
              </h3>

              <p className="mt-1.5 text-sm leading-6 text-slate-300">
                Our support team is here to
                help you get started.
              </p>

            </div>

          </div>

          <button
            type="button"
            onClick={() => openSupport()}
            className="group flex min-h-[48px] w-full shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#00BF83] px-5 py-3 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#20D99F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:w-auto"
          >

            Contact Support

            <ArrowUpRight
              size={18}
              aria-hidden="true"
              className="transition-transform motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            />

          </button>

        </div>

      </div>

    </section>
  );
}
