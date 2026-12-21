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
   firstRankBasePrize: "400.000000",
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
    {
        rank: "1st Place",
        startRank: 1,
        endRank: 1,
        percentage: "40",
        amount: "400.000000",
        perRankAmount: "400.000000",
    },
    {
        rank: "2nd Place",
        startRank: 2,
        endRank: 2,
        percentage: "20",
        amount: "200.000000",
        perRankAmount: "200.000000",
    },
    {
        rank: "3rd Place",
        startRank: 3,
        endRank: 3,
        percentage: "15",
        amount: "150.000000",
        perRankAmount: "150.000000",
    },
    {
        rank: "Ranks 4-5",
        startRank: 4,
        endRank: 5,
        percentage: "10",
        amount: "100.000000",
        perRankAmount: "50.000000",
    },
    {
        rank: "Ranks 6-10",
        startRank: 6,
        endRank: 10,
        percentage: "8",
        amount: "80.000000",
        perRankAmount: "16.000000",
    },
    {
        rank: "Ranks 11-50",
        startRank: 11,
        endRank: 50,
        percentage: "5",
        amount: "50.000000",
        perRankAmount: "1.250000",
    },
    {
        rank: "Ranks 51-100",
        startRank: 51,
        endRank: 100,
        percentage: "2",
        amount: "20.000000",
        perRankAmount: "0.400000",
    },
],

winnerConfiguration: {
    policy: "ACCURACY_HYBRID_V2",
    minimumParticipants: 2,
    maxPredictionErrorBps: 10,
    maxPaidWinners: 100,
},

    settlement: {
        value: null,
        source: null,
        declaredAt: null,
        outcome: null,
eligiblePlayerCount: null,
paidWinnerCount: null,
distributedPrize: null,
unallocatedPrize: null,
cancelledAt: null,
cancelledReason: null,
    },

    participation: {
    status: "ACTIVE",
    predictionValue: "25652.2000",
    joinedAt: "2026-12-16T11:55:00.000Z",
    settledAt: null,
    rank: null,
    reward: "0.000000",
    predictionError: null,
    winnerEligible: null,
},
};
