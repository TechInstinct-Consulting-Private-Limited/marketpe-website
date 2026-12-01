import type {
  ParticipationMode,
} from "@/types/participation";

export type ContestType =
  | "DAY_OPEN"
  | "ONE_HOUR"
  | "MIDDAY"
  | "CLOSING"
  | "NEXT_DAY_CLOSE";

export type ContestLifecycleStatus =
  | "DRAFT"
  | "SOON"
  | "OPEN"
  | "LIVE"
  | "CLOSED"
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
}

export interface UnifiedContest {
  id: string;
  title: string;
  question: string;

  type: ContestType;
  status: ContestLifecycleStatus;
  mode: ParticipationMode;

  market: ContestMarketData;

  entryFee: number;
  prizePool: number;

  participants: number;
  capacity: number;

  opensAt: string;
  startsAt: string;
  endsAt: string;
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