import type { UnifiedMyContest } from "@/types/contest";

export type PerformancePeriod = "7D" | "30D" | "90D";

export type ContestStatus = "Active" | "Won" | "Lost";

export type InstrumentType =
  | "nifty"
  | "bank"
  | "crypto"
  | "sensex";

export interface DashboardStatsData {
  walletBalance: number;
  activeContests: number;
  wonContests: number;
  lostContests: number;
}

export interface PerformanceData {
  totalPredictions: number;
  correctPredictions: number;
  incorrectPredictions: number;
  accuracy: number;
  chartData: number[];
  chartLabels: string[];
}

export interface DashboardContest extends UnifiedMyContest {
  timeLabel: string;
}

export interface DashboardMarket {
  id: string;
  name: string;
  symbol: string;
  instrument: InstrumentType;
  price: number;
  change: number;
  chartData: number[];
}

export interface UpcomingContest {
  id: string;
  name: string;
  symbol: string;
  instrument: InstrumentType;
  startLabel: string;
  entryFee: number;
}

export interface DashboardData {
  isNewUser: boolean;
  stats: DashboardStatsData;
  performance: Record<PerformancePeriod, PerformanceData>;
  contests: DashboardContest[];
  markets: DashboardMarket[];
  upcomingContests: UpcomingContest[];
}