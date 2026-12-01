import { getDemoDashboardData } from "@/lib/dashboard-demo";

import type {
  DashboardData,
  PerformanceData,
} from "@/types/dashboard";

import type {
  ParticipationMode,
} from "@/types/participation";

export function getDashboardData(
  userId: string,
  mode: ParticipationMode
): DashboardData {
  const preview = getDemoDashboardData(userId);

  if (mode === "practice") {
    return preview;
  }

  const emptyPerformance = (): PerformanceData => ({
    totalPredictions: 0,
    correctPredictions: 0,
    incorrectPredictions: 0,
    accuracy: 0,
    chartData: [],
    chartLabels: [],
  });

  return {
    isNewUser: true,

    stats: {
      walletBalance: 0,
      activeContests: 0,
      wonContests: 0,
      lostContests: 0,
    },

    performance: {
      "7D": emptyPerformance(),
      "30D": emptyPerformance(),
      "90D": emptyPerformance(),
    },

    contests: [],

    markets: preview.markets,

    upcomingContests: [],
  };
}