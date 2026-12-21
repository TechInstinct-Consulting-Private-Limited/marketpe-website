import type { WinnerConfiguration } from "@/lib/contest-api";
export type ContestMode = "practice" | "real";

export type ContestTab = "prizes" | "rules" | "board";

export type ContestStatus =
    | "SOON"
    | "OPEN"
    | "LIVE"
    | "CLOSED"
    | "SETTLED"
    | "CANCELLED"
    | "DRAFT";

export interface ContestPrizeTier {
    rank: string;
    startRank: number;
    endRank: number;
    percentage: string;
    amount: string;
    perRankAmount: string;
}

export interface ContestEntryDetails {
    status: string;
    predictionValue: string | null;
    joinedAt: string;
    settledAt: string | null;
    rank: number | null;
    reward: string;
    predictionError: string | null;
    winnerEligible: boolean | null;
}

export interface ContestDetailsData {
    publicId: string;
    mode: ContestMode;
    status: ContestStatus;

    instrument: {
        name: string;
        code: string;
        exchange: string;
    };

    contestType: string;
    question: string;

    market: {
        currentPrice: string | null;
        changePercent: number;
        observedAt: string;
        history: number[];
    };

    prizePool: string;
    entryFee: string;
    firstRankBasePrize: string | null;
    currency: string;

    players: number;
    capacity: number;

    schedule: {
        opensAt: string;
        locksAt: string;
        targetAt: string;
    };

    wallet: {
        available: string;
        reserved: string;
    };

    prizes: ContestPrizeTier[];

    winnerConfiguration: WinnerConfiguration;

    settlement: {
        value: string | null;
        source: string | null;
        declaredAt: string | null;

        outcome: string | null;

        eligiblePlayerCount: number | null;
        paidWinnerCount: number | null;

        distributedPrize: string | null;
        unallocatedPrize: string | null;

        cancelledAt: string | null;
        cancelledReason: string | null;
    };

    participation?: ContestEntryDetails | null;
}
