import type {
  UnifiedContest,
} from "@/types/contest";

export type ContestCategory =
  | "Indices"
  | "Crypto";

export interface Contest extends UnifiedContest {
  category: ContestCategory;
}

export const contests: Contest[] = [
  {
    id: "nifty-prediction",

    title: "NIFTY 50 Prediction",

    question:
      "Predict the NIFTY 50 price at contest closing.",

    category: "Indices",

    type: "ONE_HOUR",

    status: "OPEN",

    mode: "practice",

    market: {
      instrument: "nifty",
      name: "NIFTY 50",
      symbol: "NIFTY 50",
      currentPrice: 24850.65,
      changePercent: 0.85,
      chartData: [
        24780,
        24795,
        24788,
        24810,
        24802,
        24830,
        24822,
        24850.65,
      ],
    },

    entryFee: 10,
    prizePool: 500,

    participants: 32,
    capacity: 50,

    opensAt: "",
    startsAt: "",
    endsAt: "",
  },

  {
    id: "bank-nifty-challenge",

    title: "Bank Nifty Challenge",

    question:
      "Predict the BANK NIFTY closing price.",

    category: "Indices",

    type: "CLOSING",

    status: "SOON",

    mode: "practice",

    market: {
      instrument: "bank",
      name: "BANK NIFTY",
      symbol: "BANK NIFTY",
      currentPrice: 52430.8,
      changePercent: 1.24,
      chartData: [
        52100,
        52180,
        52140,
        52260,
        52310,
        52290,
        52380,
        52430.8,
      ],
    },

    entryFee: 5,
    prizePool: 250,

    participants: 18,
    capacity: 50,

    opensAt: "",
    startsAt: "",
    endsAt: "",
  },

  {
    id: "bitcoin-prediction",

    title: "Bitcoin Prediction",

    question:
      "Predict the Bitcoin price at contest closing.",

    category: "Crypto",

    type: "ONE_HOUR",

    status: "LIVE",

    mode: "practice",

    market: {
      instrument: "crypto",
      name: "BITCOIN",
      symbol: "BTC",
      currentPrice: 95420.5,
      changePercent: 2.18,
      chartData: [
        94200,
        94500,
        94380,
        94800,
        94600,
        95100,
        94950,
        95420.5,
      ],
    },

    entryFee: 20,
    prizePool: 1000,

    participants: 50,
    capacity: 50,

    opensAt: "",
    startsAt: "",
    endsAt: "",
  },

  {
    id: "sensex-challenge",

    title: "Sensex Challenge",

    question:
      "Predict the SENSEX price at the end of the contest.",

    category: "Indices",

    type: "MIDDAY",

    status: "OPEN",

    mode: "practice",

    market: {
      instrument: "sensex",
      name: "SENSEX",
      symbol: "SENSEX",
      currentPrice: 81450.25,
      changePercent: -0.32,
      chartData: [
        81800,
        81740,
        81780,
        81650,
        81690,
        81520,
        81580,
        81450.25,
      ],
    },

    entryFee: 0,
    prizePool: 100,

    participants: 65,
    capacity: 100,

    opensAt: "",
    startsAt: "",
    endsAt: "",
  },
];