import type { ParticipationMode } from "@/types/participation";

export interface PlatformModeConfig {
  enabled: boolean;
  currency: string;
  displayCurrency: string;
  virtual: boolean;
}

export interface PlatformFeatures {
  webAuthentication: boolean;
  practiceContests: boolean;
  realContests: boolean;
  deposits: boolean;
  withdrawals: boolean;
  walletRefill: boolean;
}

export interface PlatformConfig {
  name: string;
  apiVersion: string;
  defaultMode: ParticipationMode;

  modes: Record<
    ParticipationMode,
    PlatformModeConfig
  >;

  features: PlatformFeatures;
}