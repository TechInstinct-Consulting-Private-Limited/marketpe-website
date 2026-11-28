
"use client";

import {
  Headset,
  ArrowUpRight,
  ChevronRight,
} from "lucide-react";

import { openSupport } from "@/lib/support";

import { footerSections } from "@/config/footer";

export default function FooterHelpBanner() {
  const resources =
    footerSections.find(
      (section) => section.title === "Resources"
    )?.links ?? [];

  return (
    <div className="group flex h-full flex-col rounded-2xl border border-white/10 bg-[#121E2B] p-5 transition-colors hover:border-blue-400/30 sm:p-7">

      {/* Card Icon */}

      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-400/15 bg-blue-400/10">

        <Headset
          size={26}
          strokeWidth={1.8}
          className="text-[#60A5FA]"
          aria-hidden="true"
        />

      </div>

      {/* Card Heading */}

      <h3 className="mt-5 text-xl font-bold text-white">
        Need assistance?
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-400">
        Find answers to your account,
        contest and platform related questions.
      </p>

      {/* Support Shortcuts */}

      <div className="my-5 flex flex-col gap-3">

        {resources
          .filter((link) => link.supportTopic !== "home")
          .map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() =>
                openSupport(link.supportTopic)
              }
              className="flex items-center justify-between gap-2 text-left text-sm text-slate-300 transition-colors hover:text-[#00BF83]"
            >
              {link.label}

              <ChevronRight
                size={15}
                className="text-slate-500"
              />
            </button>
          ))}

      </div>

      {/* Support Button */}

      <button
        type="button"
        onClick={() => openSupport()}
        className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#00BF83] px-4 py-3 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00D695] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00BF83]"
      >
        Get Support

        <ArrowUpRight size={18} />
      </button>

    </div>
  );
}
