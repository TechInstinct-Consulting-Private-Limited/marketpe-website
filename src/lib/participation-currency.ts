import {
  PARTICIPATION_MODES,
} from "@/config/participation";

import type {
  ParticipationMode,
} from "@/types/participation";

export function formatParticipationCurrency(
  amount: number,
  mode: ParticipationMode
): string {
  const formattedAmount = new Intl.NumberFormat(
    "en-IN",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }
  ).format(amount);

  const currency =
    PARTICIPATION_MODES[mode].displayCurrency;

  return `${formattedAmount} ${currency}`;
}