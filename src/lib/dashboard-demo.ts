 
import type {
  DashboardData,
  DashboardContest,
  DashboardMarket,
  UpcomingContest,
  PerformanceData,
  PerformancePeriod,
} from "@/types/dashboard";

const demoContests: DashboardContest[] = [
  {
    id: "contest-001",
    name: "NIFTY 50 Prediction",
    symbol: "NIFTY 50",
    instrument: "nifty",
    status: "Active",
    prediction: "UP",
    entryFee: 50,
    winnings: 0,
    timeLabel: "Ends in 24 min",
  },
  {
    id: "contest-002",
    name: "Bitcoin Direction",
    symbol: "BTC / USD",
    instrument: "crypto",
    status: "Active",
    prediction: "DOWN",
    entryFee: 100,
    winnings: 0,
    timeLabel: "Ends in 1h 12m",
  },
  {
    id: "contest-003",
    name: "Bank Nifty Challenge",
    symbol: "BANK NIFTY",
    instrument: "bank",
    status: "Won",
    prediction: "UP",
    entryFee: 50,
    winnings: 120,
    timeLabel: "Completed",
  },
  {
    id: "contest-004",
    name: "Nifty Market Challenge",
    symbol: "NIFTY 50",
    instrument: "nifty",
    status: "Won",
    prediction: "DOWN",
    entryFee: 100,
    winnings: 240,
    timeLabel: "Completed",
  },
  {
    id: "contest-005",
    name: "Sensex Prediction",
    symbol: "SENSEX",
    instrument: "sensex",
    status: "Lost",
    prediction: "DOWN",
    entryFee: 50,
    winnings: 0,
    timeLabel: "Completed",
  },
  {
    id: "contest-006",
    name: "Bitcoin Market Challenge",
    symbol: "BTC / USD",
    instrument: "crypto",
    status: "Lost",
    prediction: "UP",
    entryFee: 100,
    winnings: 0,
    timeLabel: "Completed",
  },
];

const demoMarkets: DashboardMarket[] = [
  {
    id: "nifty-50",
    name: "NIFTY 50",
    symbol: "NSE",
    instrument: "nifty",
    price: 24850.65,
    change: 0.85,
    chartData: [20, 35, 28, 48, 40, 65, 58, 80],
  },
  {
    id: "bank-nifty",
    name: "BANK NIFTY",
    symbol: "NSE",
    instrument: "bank",
    price: 52430.8,
    change: 1.24,
    chartData: [15, 30, 22, 48, 40, 60, 55, 85],
  },
  {
    id: "sensex",
    name: "SENSEX",
    symbol: "BSE",
    instrument: "sensex",
    price: 81450.25,
    change: -0.32,
    chartData: [85, 72, 78, 55, 62, 38, 42, 20],
  },
  {
    id: "bitcoin",
    name: "Bitcoin",
    symbol: "BTC / USD",
    instrument: "crypto",
    price: 95420.5,
    change: 2.18,
    chartData: [10, 28, 20, 45, 38, 62, 55, 90],
  },
];

const demoUpcomingContests: UpcomingContest[] = [
  {
    id: "upcoming-001",
    name: "Nifty Market Challenge",
    symbol: "NIFTY 50",
    instrument: "nifty",
    startLabel: "Starts in 30 min",
    entryFee: 50,
  },
  {
    id: "upcoming-002",
    name: "Bitcoin Prediction",
    symbol: "BTC / USD",
    instrument: "crypto",
    startLabel: "Starts in 2 hours",
    entryFee: 100,
  },
  {
    id: "upcoming-003",
    name: "Bank Nifty Challenge",
    symbol: "BANK NIFTY",
    instrument: "bank",
    startLabel: "Starts in 3 hours",
    entryFee: 50,
  },
];

const demoPerformance: Record<
  PerformancePeriod,
  PerformanceData
> = {
  "7D": {
    totalPredictions: 24,
    correctPredictions: 18,
    incorrectPredictions: 6,
    accuracy: 75,
    chartData: [40, 55, 48, 65, 60, 80, 75],
    chartLabels: [
      "Day 1",
      "Day 2",
      "Day 3",
      "Day 4",
      "Day 5",
      "Day 6",
      "Day 7",
    ],
  },
  "30D": {
    totalPredictions: 100,
    correctPredictions: 72,
    incorrectPredictions: 28,
    accuracy: 72,
    chartData: [35, 48, 42, 60, 55, 75, 65, 72],
    chartLabels: [
      "Day 1",
      "Day 5",
      "Day 9",
      "Day 13",
      "Day 17",
      "Day 21",
      "Day 25",
      "Day 30",
    ],
  },
  "90D": {
    totalPredictions: 200,
    correctPredictions: 136,
    incorrectPredictions: 64,
    accuracy: 68,
    chartData: [20, 35, 30, 48, 40, 60, 55, 75, 68],
    chartLabels: [
      "Day 1",
      "Day 12",
      "Day 23",
      "Day 34",
      "Day 45",
      "Day 56",
      "Day 67",
      "Day 78",
      "Day 90",
    ],
  },
};

function createEmptyPerformance(): PerformanceData {
  return {
    totalPredictions: 0,
    correctPredictions: 0,
    incorrectPredictions: 0,
    accuracy: 0,
    chartData: [],
    chartLabels: [],
  };
}

export function getDemoDashboardData(
  userId: string
): DashboardData {
  const isNewUser = userId !== "demo-existing-user";

  return {
    isNewUser,

    stats: {
      // Keep consistent with the existing demo Navbar.
      walletBalance: 0,
      activeContests: isNewUser ? 0 : 2,
      wonContests: isNewUser ? 0 : 18,
      lostContests: isNewUser ? 0 : 6,
    },

    performance: isNewUser
      ? {
          "7D": createEmptyPerformance(),
          "30D": createEmptyPerformance(),
          "90D": createEmptyPerformance(),
        }
      : demoPerformance,

    contests: isNewUser ? [] : demoContests,

    markets: demoMarkets,

    upcomingContests: demoUpcomingContests,
  };
}

export function formatDashboardCurrency(
  amount: number
): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDashboardNumber(
  amount: number
): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}
