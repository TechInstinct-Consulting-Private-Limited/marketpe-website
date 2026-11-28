
"use client";

import { ChevronRight } from "lucide-react";

import type {
  SupportTopic,
} from "@/config/support";

interface SupportTopicCardProps {
  topic: SupportTopic;
  onSelect: (topic: SupportTopic) => void;
}

export default function SupportTopicCard({
  topic,
  onSelect,
}: SupportTopicCardProps) {
  const Icon = topic.icon;

  return (
    <button
      type="button"
      onClick={() => onSelect(topic)}
      className="group flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left transition-colors hover:border-[#00BF83]/50 hover:bg-emerald-50/40 focus-visible:outline-2 focus-visible:outline-[#00865D]"
    >
      {/* Topic Icon */}

      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
        style={{
          color: topic.color,
          backgroundColor: topic.background,
        }}
      >
        <Icon
          size={21}
          strokeWidth={1.8}
          aria-hidden="true"
        />
      </div>

      {/* Topic Details */}

      <div className="min-w-0 flex-1">

        <p className="text-sm font-semibold text-[#081C2C]">
          {topic.title}
        </p>

        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          {topic.subtitle}
        </p>

      </div>

      {/* Arrow */}

      <ChevronRight
        size={17}
        aria-hidden="true"
        className="shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-[#00865D] motion-reduce:transform-none"
      />

    </button>
  );
}
