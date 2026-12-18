"use client";

import {
  GraduationCap,
  Wallet,
} from "lucide-react";

import {
  useParticipationMode,
} from "@/hooks/useParticipationMode";

import type {
  ParticipationMode,
} from "@/types/participation";

interface ParticipationModeSwitchProps {
  variant?: "desktop" | "mobile";
}

const modeOptions = [
  {
    id: "practice",
    label: "Practice",
    icon: GraduationCap,
    activeClass:
      "bg-blue-100 text-blue-700 shadow-sm",
  },
  {
    id: "real",
    label: "Real",
    icon: Wallet,
    activeClass:
      "bg-emerald-100 text-emerald-700 shadow-sm",
  },
] as const;

export default function ParticipationModeSwitch({
  variant = "desktop",
}: ParticipationModeSwitchProps) {
  const { mode, setMode } =
    useParticipationMode();

  const isMobile = variant === "mobile";

  const handleModeChange = (
    nextMode: ParticipationMode
  ) => {
    if (mode !== nextMode) {
      setMode(nextMode);
    }
  };

  return (
    <div
      role="group"
      aria-label="Participation mode"
      className={`flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-100 p-1 ${
        isMobile ? "w-full" : "shrink-0"
      }`}
    >
      {modeOptions.map((option) => {
        const Icon = option.icon;
        const active = mode === option.id;
        const unavailable = option.id === "real";

        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={active}
            disabled={unavailable}
            title={unavailable ? "Real Mode is coming soon" : undefined}
            onClick={() =>
              handleModeChange(option.id)
            }
            className={`flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
              isMobile ? "flex-1 py-2" : ""
            } ${
              active
                ? option.activeClass
                : unavailable
                  ? "cursor-not-allowed text-slate-400"
                  : "text-slate-500 hover:bg-white hover:text-slate-700"
            }`}
          >
            <Icon size={16} strokeWidth={2} />

            <span>
              {option.label}
              {unavailable && " · Coming Soon"}
              {isMobile ? " Mode" : ""}
            </span>
          </button>
        );
      })}
    </div>
  );
}
