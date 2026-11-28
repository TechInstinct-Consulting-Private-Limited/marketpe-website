
export type LeaderboardPeriod =
  | "Daily"
  | "Weekly"
  | "Monthly";

export interface LeaderboardPlayer {
  id: number;
  username: string;
  initials: string;
  color: string;
  background: string;
  points: Record<LeaderboardPeriod, number>;
  predictions: Record<LeaderboardPeriod, number>;
  correctPredictions: Record<LeaderboardPeriod, number>;
}

export const leaderboardPlayers: LeaderboardPlayer[] = [
  {
    id: 1,
    username: "MarketMaster",
    initials: "MM",
    color: "#D97706",
    background: "#FFF3DF",
    points: {
      Daily: 1480,
      Weekly: 9850,
      Monthly: 37430,
    },
    predictions: {
      Daily: 10,
      Weekly: 100,
      Monthly: 400,
    },
    correctPredictions: {
      Daily: 9,
      Weekly: 92,
      Monthly: 368,
    },
  },
  {
    id: 2,
    username: "TradeKing",
    initials: "TK",
    color: "#64748B",
    background: "#E2E8F0",
    points: {
      Daily: 1320,
      Weekly: 8720,
      Monthly: 33136,
    },
    predictions: {
      Daily: 10,
      Weekly: 90,
      Monthly: 350,
    },
    correctPredictions: {
      Daily: 8,
      Weekly: 79,
      Monthly: 308,
    },
  },
  {
    id: 3,
    username: "CryptoAce",
    initials: "CA",
    color: "#B45309",
    background: "#FDE8D4",
    points: {
      Daily: 1190,
      Weekly: 7940,
      Monthly: 30172,
    },
    predictions: {
      Daily: 12,
      Weekly: 80,
      Monthly: 300,
    },
    correctPredictions: {
      Daily: 10,
      Weekly: 68,
      Monthly: 255,
    },
  },
  {
    id: 4,
    username: "StockWizard",
    initials: "SW",
    color: "#2563EB",
    background: "#E8F0FF",
    points: {
      Daily: 1080,
      Weekly: 7250,
      Monthly: 27550,
    },
    predictions: {
      Daily: 10,
      Weekly: 75,
      Monthly: 280,
    },
    correctPredictions: {
      Daily: 8,
      Weekly: 61,
      Monthly: 230,
    },
  },
  {
    id: 5,
    username: "BullRunner",
    initials: "BR",
    color: "#00865D",
    background: "#E0F8EE",
    points: {
      Daily: 1020,
      Weekly: 6810,
      Monthly: 25878,
    },
    predictions: {
      Daily: 10,
      Weekly: 70,
      Monthly: 260,
    },
    correctPredictions: {
      Daily: 8,
      Weekly: 56,
      Monthly: 208,
    },
  },
  {
    id: 6,
    username: "ChartExpert",
    initials: "CE",
    color: "#7C3AED",
    background: "#F1E9FF",
    points: {
      Daily: 940,
      Weekly: 6240,
      Monthly: 23712,
    },
    predictions: {
      Daily: 9,
      Weekly: 65,
      Monthly: 250,
    },
    correctPredictions: {
      Daily: 7,
      Weekly: 51,
      Monthly: 195,
    },
  },
  {
    id: 7,
    username: "MarketPro",
    initials: "MP",
    color: "#0891B2",
    background: "#E1F6FC",
    points: {
      Daily: 890,
      Weekly: 5980,
      Monthly: 22724,
    },
    predictions: {
      Daily: 8,
      Weekly: 60,
      Monthly: 240,
    },
    correctPredictions: {
      Daily: 6,
      Weekly: 46,
      Monthly: 182,
    },
  },
];

export const leaderboardPeriods = [
  "Daily",
  "Weekly",
  "Monthly",
] as const;
