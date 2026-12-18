import type {
  ParticipationMode,
} from "@/types/participation";

export type ContestType =
  | "DAY_OPEN"
  | "ONE_HOUR"
  | "MIDDAY"
  | "CLOSING"
  | "NEXT_DAY_CLOSE"
  | "CUSTOM";

export type ContestLifecycleStatus =
  | "DRAFT"
  | "SOON"
  | "OPEN"
  | "LIVE"
  | "CLOSED"
  | "SETTLED"
  | "CANCELLED";

export type MyContestStatus =
  | "Active"
  | "Won"
  | "Lost";

export type ContestInstrument =
  | "nifty"
  | "bank"
  | "sensex"
  | "crypto";

export interface ContestMarketData {
  instrument: ContestInstrument;
  name: string;
  symbol: string;
  currentPrice: number | null;
  changePercent: number | null;
  chartData: number[];
  provider?: string | null;
  observedAt?: string | null;
  stale?: boolean;
}

export interface UnifiedContest {
  id: string;
  title: string;
  question: string;

  type: ContestType;
  status: ContestLifecycleStatus;
  mode: ParticipationMode;

  market: ContestMarketData;

  entryFee: number | string;
  prizePool: number | string;

  participants: number;
  capacity: number;

  opensAt: string;
  startsAt: string;
  endsAt: string;
  liveAt?: string | null;
  currency?: "DEMO_USDT";
  fillPercent?: number;
}

export interface UnifiedMyContest {
  id: string;
  contestId: string;
  title: string;

  type: ContestType;
  status: MyContestStatus;
  mode: ParticipationMode;

  market: ContestMarketData;

  predictedPrice: number;
  closingPrice: number | null;

  entryFee: number;
  winnings: number | null;

  rank: number | null;

  endsAt: string;
}
