
"use client";

import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const handleScrollToTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: 0,
      behavior: reduceMotion
        ? "instant"
        : "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={handleScrollToTop}
      aria-label="Back to top"
      className="group inline-flex min-h-11 items-center justify-center gap-3 rounded-xl border border-white/10 bg-[#121E2B] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-[#00BF83]/40 hover:text-[#00BF83] focus-visible:outline-2 focus-visible:outline-[#00BF83]"
    >
      Back to Top

      <ArrowUp
        size={17}
        aria-hidden="true"
        className="text-[#00BF83] transition-transform group-hover:-translate-y-1 motion-reduce:transform-none"
      />
    </button>
  );
}
