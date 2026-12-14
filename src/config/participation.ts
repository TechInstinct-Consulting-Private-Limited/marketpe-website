import type {
  ParticipationMode,
  ParticipationModeConfig,
} from "@/types/participation";

export const DEFAULT_PARTICIPATION_MODE: ParticipationMode =
  "practice";

// Real participation has no approved server-side implementation yet. This is
// presentation support only; it must not be used to authorize operations.
export const ENABLED_PARTICIPATION_MODES = [
  "practice",
] as const satisfies readonly ParticipationMode[];

export function isParticipationModeEnabled(
  mode: ParticipationMode
): boolean {
  return ENABLED_PARTICIPATION_MODES.includes(
    mode as (typeof ENABLED_PARTICIPATION_MODES)[number]
  );
}

export const PARTICIPATION_STORAGE_KEY =
  "marketpe:participation-mode";

export const PARTICIPATION_MODES: Record<
  ParticipationMode,
  ParticipationModeConfig
> = {
  practice: {
    id: "practice",
    label: "Practice Mode",
    shortLabel: "Practice",
    description: "Practice predictions without risking real money.",
    currency: "DEMO_USDT",
    displayCurrency: "Demo USDT",
    accentColor: "#2563EB",
    virtual: true,
  },

  real: {
    id: "real",
    label: "Real Mode",
    shortLabel: "Real",
    description: "Participate using real funds when available.",
    currency: "USDT",
    displayCurrency: "USDT",
    accentColor: "#059669",
    virtual: false,
  },
};
