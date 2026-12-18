import type { ContestDetailsData } from "./contest-details.types";

export const contestDetailsPreview: ContestDetailsData = {
    publicId: "design-preview",
    mode: "practice",
    status: "OPEN",

    instrument: {
        name: "NIFTY 50",
        code: "NIFTY",
        exchange: "NSE",
    },

    contestType: "Day Open Prediction",

    question:
        "Predict the opening value of NIFTY 50 at the scheduled market opening time.",

    market: {
        currentPrice: "25652.20",
        changePercent: -0.96,
        observedAt: "2026-12-16T15:30:00+05:30",
        history: [
            25900, 25875, 25920, 25840,
            25865, 25810, 25835, 25760,
            25790, 25720, 25755, 25680,
            25710, 25652.20,
        ],
    },

    prizePool: "1000.00",
    entryFee: "50.00",
    maxWin: "400.00",
    currency: "Demo USDT",

    players: 1,
    capacity: 100,

    schedule: {
        opensAt: "2026-12-16T15:31:00+05:30",
        locksAt: "2026-12-17T08:59:00+05:30",
        targetAt: "2026-12-17T09:15:00+05:30",
    },

    wallet: {
   available: "25.00",
    reserved: "50.00",
    },

    prizes: [
        { rank: "1", percentage: "40", amount: "400.00" },
        { rank: "2", percentage: "20", amount: "200.00" },
        { rank: "3", percentage: "15", amount: "150.00" },
        { rank: "4-5", percentage: "10", amount: "100.00" },
        { rank: "6-10", percentage: "8", amount: "80.00" },
    ],

    settlement: {
        value: null,
        source: null,
        declaredAt: null,
    },

    participation: {
    status: "ACTIVE",
    predictionValue: "25652.2000",
    joinedAt: "2026-12-16T11:55:00.000Z",
    settledAt: null,
    rank: null,
    reward: "0.000000",
},
};
