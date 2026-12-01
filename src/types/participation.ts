export type ParticipationMode = "practice" | "real";

export interface ParticipationModeConfig {
  id: ParticipationMode;
  label: string;
  shortLabel: string;
  description: string;
  currency: string;
  displayCurrency: string;
  accentColor: string;
  virtual: boolean;
}