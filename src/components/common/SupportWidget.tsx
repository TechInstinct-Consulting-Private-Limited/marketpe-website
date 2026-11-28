
"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import Link from "next/link";

import {
  MessageCircle,
  Headset,
  X,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import SupportTopicCard from
  "@/components/common/SupportTopicCard";

import SupportFAQ from
  "@/components/common/SupportFAQ";

import {
  supportTopics,
  type SupportTopic,
} from "@/config/support";

export default function SupportWidget() {
  const [isOpen, setIsOpen] =
    useState(false);

  const [selectedTopic, setSelectedTopic] =
    useState<SupportTopic | null>(null);

  const reduceMotion = useReducedMotion();

  const panelId = useId();

  const launcherRef =
    useRef<HTMLButtonElement>(null);

  const closeButtonRef =
    useRef<HTMLButtonElement>(null);

  const panelRef =
    useRef<HTMLElement>(null);

  const backButtonRef =
    useRef<HTMLButtonElement>(null);

  const topicHeadingRef =
    useRef<HTMLHeadingElement>(null);

  const openWidget = () => {
    setSelectedTopic(null);
    setIsOpen(true);
  };

  const closeWidget = () => {
    setIsOpen(false);
    launcherRef.current?.focus();
  };

  const toggleWidget = () => {
    if (isOpen) {
      closeWidget();
    } else {
      openWidget();
    }
  };

  /* Escape Key Support */

  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };

    window.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [isOpen]);

  /* Focus Management */

  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 50);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !selectedTopic) return;

    const timer = window.setTimeout(() => {
      topicHeadingRef.current?.focus();
    }, 50);

    return () => window.clearTimeout(timer);
  }, [isOpen, selectedTopic]);

  /* Close On Outside Click */

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (
      event: PointerEvent
    ) => {
      const target = event.target as Node;

      if (
        panelRef.current?.contains(target) ||
        launcherRef.current?.contains(target)
      ) {
        return;
      }

      setIsOpen(false);
    };

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [isOpen]);

  const SelectedIcon = selectedTopic?.icon;

  return (
    <div className="fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-3 z-[100] sm:bottom-6 sm:right-6">

      {/* Support Panel */}

      <AnimatePresence>

        {isOpen && (
          <motion.section
            ref={panelRef}
            id={panelId}
            aria-label="MarketPe Help Center"
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : 20,
              scale: reduceMotion ? 1 : 0.96,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : 15,
              scale: reduceMotion ? 1 : 0.96,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.22,
            }}
            className="absolute bottom-[76px] right-0 flex max-h-[calc(100dvh-110px)] w-[calc(100vw-24px)] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[370px]"
          >
            {/* Support Header */}

            <div className="relative isolate shrink-0 overflow-hidden bg-[#062B36] p-5">

              {/* Background Glow */}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 -z-10 h-48 w-48 rounded-full bg-[#00BF83]/20 blur-3xl"
              />

              <div className="flex items-center gap-3">

                {/* Support Logo */}

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#00BF83] text-[#062B36]">

                  <Headset
                    size={27}
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />

                </div>

                {/* Support Name */}

                <div className="min-w-0 flex-1">

                  <h2 className="text-base font-bold text-white">
                    MarketPe Support
                  </h2>

                  <p className="mt-1 text-xs text-[#7DE8C7]">
                    Help Center
                  </p>

                </div>

                {/* Close Button */}

                <button
                  ref={closeButtonRef}
                  type="button"
                  aria-label="Close support panel"
                  onClick={closeWidget}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[#00BF83]"
                >
                  <X size={21} />
                </button>

              </div>

              {/* Welcome Message */}

              <div className="mt-5">

                <h3 className="text-2xl font-bold tracking-tight text-white">
                  Hi there! 👋
                </h3>

                <p className="mt-2 text-sm text-slate-300">
                  How can we help you today?
                </p>

              </div>

            </div>

            {/* Scrollable Support Body */}

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#F8FAFC] p-4">

              <AnimatePresence mode="wait" initial={false}>

                {!selectedTopic ? (
                  <motion.div
                    key="support-home"
                    initial={{
                      opacity: 0,
                      x: reduceMotion ? 0 : -10,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: reduceMotion ? 0 : -10,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.15,
                    }}
                  >
                    <p className="mb-3 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                      Quick Help
                    </p>

                    <div className="flex flex-col gap-2.5">

                      {supportTopics.map((topic) => (
                        <SupportTopicCard
                          key={topic.id}
                          topic={topic}
                          onSelect={setSelectedTopic}
                        />
                      ))}

                    </div>

                  </motion.div>
                ) : (
                  <motion.div
                    key={selectedTopic.id}
                    initial={{
                      opacity: 0,
                      x: reduceMotion ? 0 : 12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: reduceMotion ? 0 : 12,
                    }}
                    transition={{
                      duration: reduceMotion ? 0 : 0.15,
                    }}
                  >
                    {/* Back Navigation */}

                    <button
                      ref={backButtonRef}
                      type="button"
                      onClick={() =>
                        setSelectedTopic(null)
                      }
                      className="mb-4 inline-flex items-center gap-2 rounded-md text-xs font-semibold text-[#00865D] hover:text-[#006C4B] focus-visible:outline-2 focus-visible:outline-[#00865D]"
                    >
                      <ArrowLeft size={16} />

                      Back to Help Center

                    </button>

                    {/* Selected Topic */}

                    <div className="mb-5">

                      <div
                        className="flex h-12 w-12 items-center justify-center rounded-xl"
                        style={{
                          color: selectedTopic.color,
                          backgroundColor:
                            selectedTopic.background,
                        }}
                      >
                        {SelectedIcon && (
                          <SelectedIcon
                            size={26}
                            strokeWidth={1.8}
                          />
                        )}
                      </div>

                      <h3
                        ref={topicHeadingRef}
                        tabIndex={-1}
                        className="mt-3 text-lg font-bold text-[#081C2C]"
                      >
                        {selectedTopic.title}
                      </h3>

                      <p className="mt-1 text-xs text-slate-500">
                        Frequently asked questions
                      </p>

                    </div>

                    {/* FAQ Accordion */}

                    <SupportFAQ
                      faqs={selectedTopic.faqs}
                    />

                    {/* Optional Action */}

                    {selectedTopic.action && (
                      <Link
                        href={selectedTopic.action.href}
                        onClick={closeWidget}
                        className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#00BF83] px-4 py-3 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00A872]"
                      >
                        {selectedTopic.action.label}

                        <ArrowRight size={17} />

                      </Link>
                    )}

                  </motion.div>
                )}

              </AnimatePresence>

            </div>

            {/* Support Footer */}

            <div className="flex shrink-0 items-center justify-center gap-2 border-t border-slate-100 bg-white px-4 py-3">

              <ShieldCheck
                size={15}
                className="text-[#00865D]"
                aria-hidden="true"
              />

              <span className="text-[11px] font-medium text-slate-500">
                MarketPe Help Center
              </span>

            </div>

          </motion.section>
        )}

      </AnimatePresence>

      {/* Floating Launcher */}

      <div className="relative flex items-center justify-end">

        {/* Need Help Label */}

        <AnimatePresence>

          {!isOpen && (
            <motion.div
              initial={{
                opacity: 0,
                x: reduceMotion ? 0 : 10,
              }}
              animate={{
                opacity: 1,
                x: 0,
              }}
              exit={{
                opacity: 0,
                x: reduceMotion ? 0 : 10,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.2,
              }}
              className="pointer-events-none absolute right-[76px] hidden whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-lg sm:block"
            >
              <span className="text-xs font-semibold text-[#081C2C]">
                Need Help?
              </span>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Floating Button */}

        <motion.button
          ref={launcherRef}
          type="button"
          aria-label={
            isOpen
              ? "Close customer support"
              : "Open customer support"
          }
          aria-expanded={isOpen}
          aria-controls={
            isOpen ? panelId : undefined
          }
          onClick={toggleWidget}
          whileHover={
            reduceMotion
              ? undefined
              : { scale: 1.06 }
          }
          whileTap={
            reduceMotion
              ? undefined
              : { scale: 0.94 }
          }
          className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full bg-[#00BF83] text-[#062B36] shadow-[0_8px_30px_rgba(0,191,131,0.35)] transition-colors hover:bg-[#00D695] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00865D] sm:h-16 sm:w-16"
        >
          <AnimatePresence mode="wait" initial={false}>

            <motion.span
              key={isOpen ? "close" : "chat"}
              initial={{
                opacity: 0,
                rotate: reduceMotion ? 0 : -45,
              }}
              animate={{
                opacity: 1,
                rotate: 0,
              }}
              exit={{
                opacity: 0,
                rotate: reduceMotion ? 0 : 45,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.15,
              }}
            >
              {isOpen ? (
                <X
                  size={28}
                  strokeWidth={2.2}
                />
              ) : (
                <MessageCircle
                  size={29}
                  strokeWidth={2}
                />
              )}
            </motion.span>

          </AnimatePresence>

        </motion.button>

      </div>

    </div>
  );
}
