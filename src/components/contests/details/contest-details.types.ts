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
    percentage: string;
    amount: string;
}

export interface ContestEntryDetails {
    status: string;
    predictionValue: string | null;
    joinedAt: string;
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
        currentPrice: string;
        changePercent: number;
        observedAt: string;
        history: number[];
    };

    prizePool: string;
    entryFee: string;
    maxWin: string;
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

    participation?: ContestEntryDetails | null;
}