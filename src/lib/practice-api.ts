import { restoreAuthSession } from "@/lib/auth-session";

// ========================================
// Types
// ========================================
import type {
    WinnerPolicy,
    WinnerConfiguration,
    ContestSettlement,
} from "@/lib/contest-api";
export type PracticeCurrency = "DEMO_USDT";

export type DemoUsdtWallet = {
    currency: "DEMO_USDT";
    available: string;
    reserved: string;
};

export type PracticeWalletBalance = DemoUsdtWallet;

export type PracticeWallet = {
    mode: "practice";
    wallet: DemoUsdtWallet;
};

export type EligibilityReason =
    | "ALREADY_JOINED"
    | "CONTEST_NOT_OPEN"
    | "ENTRY_DEADLINE_PASSED"
    | "CONTEST_FULL"
    | "CONTEST_UNAVAILABLE"
    | "INSUFFICIENT_BALANCE";
export type PracticeContestSettlement =
    Omit<ContestSettlement, "value"> & {
        value: string | null;
    };

export type PracticeParticipationSettlement =
    PracticeContestSettlement & {
        declaredAt: string | null;
        winnerPolicy: WinnerPolicy | null;
    };
export type ContestParticipation = {
    publicId: string;
    mode: "practice";
    currency: PracticeCurrency;
    lifecycleStatus: string;

    entryFee: {
        amount: string;
        currency: PracticeCurrency;
    };

    wallet: PracticeWalletBalance;

    participation: {
        status: string;
        predictionValue: string | null;
        joinedAt: string;
        settledAt: string | null;
        rank: number | null;
        reward: string;

        predictionError: string | null;
        winnerEligible: boolean | null;
    } | null;

    settlement: PracticeParticipationSettlement | null;

    eligibility: {
        canJoin: boolean;
        reason: EligibilityReason | null;
    };

    capacity: {
        players: number;
        capacity: number;
        remaining: number;
    };

    deadline: string | null;
};

export type JoinContestRequest = {
    predictionValue: string;
};

export type JoinContestResponse = {
    participation: ContestParticipation;
};

export type PracticeMyContest = {
    id: string;
    publicId: string;
    title: string;
    question: string;
    entryStatus: "ACTIVE" | "WON" | "LOST" | "CANCELLED";
    contestStatus: string;
    contestType: string;
    instrument: { code: string; name: string; currentPrice: string | null; observedAt: string | null };
    predictionValue: string;
    entryFee: string;
    reward: string;
    rank: number | null;
    predictionError: string | null;
    winnerEligible: boolean | null;
    winnerConfiguration: WinnerConfiguration;
    joinedAt: string;
    settledAt: string | null;
    schedule: { opensAt: string; liveAt: string | null; closesAt: string };
    settlement: PracticeContestSettlement;
    currency: "DEMO_USDT";
};

export type PracticeWalletTransaction = {
    id: string;
    type: "WELCOME" | "ENTRY_RESERVED" | "ENTRY_SETTLED" | "REWARD_CREDITED" | "ENTRY_REFUNDED";
    amount: string;
    availableDelta: string;
    reservedDelta: string;
    contest: { publicId: string; title: string } | null;
    entryId: string | null;
    createdAt: string;
};

// ========================================
// Error handling
// ========================================

export class PracticeApiError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly status: number,
        public readonly outcomeUnknown = false
    ) {
        super(message);
        this.name = "PracticeApiError";
    }
}

const PUBLIC_ID_PATTERN =
    /^[a-z0-9][a-z0-9-]{2,79}$/i;

const USDT_AMOUNT_PATTERN =
    /^\d+\.\d{6}$/;

const ELIGIBILITY_REASONS =
    new Set<EligibilityReason>([
        "ALREADY_JOINED",
        "CONTEST_NOT_OPEN",
        "ENTRY_DEADLINE_PASSED",
        "CONTEST_FULL",
        "CONTEST_UNAVAILABLE",
        "INSUFFICIENT_BALANCE",
    ]);

// ========================================
// Validation helpers
// ========================================

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function isString(value: unknown): value is string {
    return typeof value === "string";
}

function isCount(
    value: unknown
): value is number {
    return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value >= 0
    );
}

function isUsdtAmount(
    value: unknown
): value is string {
    return (
        typeof value === "string" &&
        USDT_AMOUNT_PATTERN.test(value)
    );
}

function isSignedUsdtAmount(value: unknown): value is string {
    return typeof value === "string" && /^-?(0|[1-9]\d{0,12})\.\d{6}$/.test(value);
}

function isCurrency(
    value: unknown
): value is PracticeCurrency {
    return (
        value === "DEMO_USDT"
    );
}

function isDateString(
    value: unknown
): value is string {
    return (
        typeof value === "string" &&
        Number.isFinite(Date.parse(value))
    );
}

function invalidResponse(): never {
    throw new PracticeApiError(
        "Invalid Practice service response.",
        "INVALID_RESPONSE",
        502
    );
}

function nullableCount(value: unknown): number | null {
    if (value == null) return null;

    if (!isCount(value)) {
        return invalidResponse();
    }

    return value;
}

function nullableText(value: unknown): string | null {
    if (value == null) return null;

    if (!isString(value)) {
        return invalidResponse();
    }

    return value;
}

function nullableDate(value: unknown): string | null {
    if (value == null) return null;

    if (!isDateString(value)) {
        return invalidResponse();
    }

    return value;
}

function nullableBoolean(value: unknown): boolean | null {
    if (value == null) return null;

    if (typeof value !== "boolean") {
        return invalidResponse();
    }

    return value;
}

function nullableUsdtAmount(value: unknown): string | null {
    if (value == null) return null;

    if (
        typeof value !== "string" ||
        !/^(0|[1-9]\d{0,12})\.\d{6}$/.test(value)
    ) {
        return invalidResponse();
    }

    const atomic = value.replace(".", "")
        .replace(/^0+/, "") || "0";

    const maxAtomic = "9223372036854775807";

    if (
        atomic.length > maxAtomic.length ||
        (
            atomic.length === maxAtomic.length &&
            atomic > maxAtomic
        )
    ) {
        return invalidResponse();
    }

    return value;
}

function nullablePredictionError(
    value: unknown
): string | null {
    if (value == null) return null;

    if (
        typeof value !== "string" ||
        !/^\d+(?:\.\d+)?$/.test(value)
    ) {
        return invalidResponse();
    }

    return value;
}

function parseWinnerPolicy(
    value: unknown
): WinnerPolicy | null {
    if (value == null) return null;

    if (
        value !== "LEGACY_CLOSEST_V1" &&
        value !== "ACCURACY_HYBRID_V2"
    ) {
        return invalidResponse();
    }

    return value;
}

function parseWinnerConfiguration(
    value: unknown
): WinnerConfiguration {
    if (value == null) {
        return {
            policy: null,
            minimumParticipants: null,
            maxPredictionErrorBps: null,
            maxPaidWinners: null,
        };
    }

    if (!isRecord(value)) {
        return invalidResponse();
    }

    const policy = parseWinnerPolicy(value.policy);

    const minimumParticipants =
        nullableCount(value.minimumParticipants);

    const maxPredictionErrorBps =
        nullableCount(value.maxPredictionErrorBps);

    const maxPaidWinners =
        nullableCount(value.maxPaidWinners);

    if (policy === "ACCURACY_HYBRID_V2") {
        if (
            minimumParticipants === null ||
            minimumParticipants < 2 ||
            maxPredictionErrorBps === null ||
            maxPredictionErrorBps < 1 ||
            maxPredictionErrorBps > 10000 ||
            maxPaidWinners === null ||
            maxPaidWinners < 2
        ) {
            return invalidResponse();
        }
    }

    return {
        policy,
        minimumParticipants,
        maxPredictionErrorBps,
        maxPaidWinners,
    };
}

function parseSettlement(
    value: unknown
): PracticeContestSettlement {
    if (!isRecord(value)) {
        return invalidResponse();
    }

    return {
        value: nullableText(value.value),

        source: nullableText(value.source),

        outcome: nullableText(value.outcome),

        eligiblePlayerCount:
            nullableCount(value.eligiblePlayerCount),

        paidWinnerCount:
            nullableCount(value.paidWinnerCount),

        distributedPrize:
            nullableUsdtAmount(value.distributedPrize),

        unallocatedPrize:
            nullableUsdtAmount(value.unallocatedPrize),

        cancelledAt:
            nullableDate(value.cancelledAt),

        cancelledReason:
            nullableText(value.cancelledReason),
    };
}

function validatePublicId(publicId: string) {
    if (!PUBLIC_ID_PATTERN.test(publicId)) {
        throw new PracticeApiError(
            "Invalid contest identifier.",
            "VALIDATION_ERROR",
            400
        );
    }
}

// ========================================
// Wallet response parser
// ========================================

function parseWalletBalance(
    value: unknown
): PracticeWalletBalance {
    if (!isRecord(value)) {
        return invalidResponse();
    }

    if (
        value.currency === "DEMO_USDT" &&
        isUsdtAmount(value.available) &&
        isUsdtAmount(value.reserved)
    ) {
        return {
            currency: "DEMO_USDT",
            available: value.available,
            reserved: value.reserved,
        };
    }

    return invalidResponse();
}

function parsePracticeWallet(value: unknown): PracticeWallet {
    if (!isRecord(value) || value.mode !== "practice") {
        return invalidResponse();
    }
    return {
        mode: "practice",
        wallet: parseWalletBalance(value.wallet),
    };
}

// ========================================
// Participation response parser
// ========================================

function parseParticipation(
    value: unknown,
    expectedPublicId: string
): ContestParticipation {
    if (
        !isRecord(value) ||
        value.publicId !== expectedPublicId ||
        value.mode !== "practice" ||
        !isCurrency(value.currency) ||
        typeof value.lifecycleStatus !== "string" ||
        !isRecord(value.entryFee) ||
        !isRecord(value.eligibility) ||
        !isRecord(value.capacity)
    ) {
        return invalidResponse();
    }

    const currency = value.currency;

    if (
        value.entryFee.currency !== currency ||
        !isUsdtAmount(value.entryFee.amount)
    ) {
        return invalidResponse();
    }

    const wallet = parseWalletBalance(value.wallet);

    if (wallet.currency !== currency) {
        return invalidResponse();
    }

    const eligibility = value.eligibility;
    const reason = eligibility.reason;

    if (
        typeof eligibility.canJoin !== "boolean" ||
        (
            reason !== null &&
            (
                typeof reason !== "string" ||
                !ELIGIBILITY_REASONS.has(
                    reason as EligibilityReason
                )
            )
        ) ||
        eligibility.canJoin !== (reason === null)
    ) {
        return invalidResponse();
    }

    const capacity = value.capacity;

    if (
        !isCount(capacity.players) ||
        !isCount(capacity.capacity) ||
        !isCount(capacity.remaining) ||
        capacity.remaining !== Math.max(
            0,
            capacity.capacity - capacity.players
        )
    ) {
        return invalidResponse();
    }

    let participation:
        ContestParticipation["participation"] = null;

    if (value.participation !== null) {
        const entry = value.participation;

        if (
            !isRecord(entry) ||
            typeof entry.status !== "string" ||
            (
                entry.predictionValue !== null &&
                !isString(entry.predictionValue)
            ) ||
            !isDateString(entry.joinedAt) ||
            !(entry.settledAt === null || isDateString(entry.settledAt)) ||
            !(entry.rank === null || (isCount(entry.rank) && entry.rank > 0)) ||
            !isUsdtAmount(entry.reward)
        ) {
            return invalidResponse();
        }

        participation = {
            status: entry.status,
            predictionValue: entry.predictionValue,
            joinedAt: entry.joinedAt,
            settledAt: entry.settledAt,
            rank: entry.rank,
            reward: entry.reward,

            predictionError:
                nullablePredictionError(entry.predictionError),

            winnerEligible:
                nullableBoolean(entry.winnerEligible),
        };
    }

    let settlement: ContestParticipation["settlement"] = null;

    if (value.settlement !== null) {
        const result = value.settlement;
        if (
            !isRecord(result) ||
            !(result.value === null || isString(result.value)) ||
            !(result.source === null || isString(result.source)) ||
            !(result.declaredAt === null || isDateString(result.declaredAt))
        ) {
            return invalidResponse();
        }

        settlement = {
            ...parseSettlement(result),

            declaredAt:
                nullableDate(result.declaredAt),

            winnerPolicy:
                parseWinnerPolicy(result.winnerPolicy),
        };
    }

    if (
        (participation !== null) !==
        (reason === "ALREADY_JOINED")
    ) {
        return invalidResponse();
    }

    if (
        value.deadline !== null &&
        !isDateString(value.deadline)
    ) {
        return invalidResponse();
    }

    return {
        publicId: expectedPublicId,
        mode: "practice",
        currency,
        lifecycleStatus: value.lifecycleStatus,

        entryFee: {
            amount: value.entryFee.amount,
            currency,
        },

        wallet,
        participation,
        settlement,

        eligibility: {
            canJoin: eligibility.canJoin,
            reason: reason as EligibilityReason | null,
        },

        capacity: {
            players: capacity.players,
            capacity: capacity.capacity,
            remaining: capacity.remaining,
        },

        deadline: value.deadline,
    };
}

function parseMyContest(value: unknown): PracticeMyContest {
    if (!isRecord(value) || !isString(value.id) || !isString(value.publicId) || !isString(value.title) || !isString(value.question) ||
        !["ACTIVE", "WON", "LOST", "CANCELLED"].includes(String(value.entryStatus)) || !isString(value.contestStatus) ||
        !isString(value.contestType) || !isRecord(value.instrument) || !isString(value.predictionValue) ||
        !isUsdtAmount(value.entryFee) || !isUsdtAmount(value.reward) || !isDateString(value.joinedAt) ||
        !isRecord(value.schedule) || !isRecord(value.settlement) || value.currency !== "DEMO_USDT") return invalidResponse();

    if (!isString(value.instrument.code) || !isString(value.instrument.name) ||
        !(value.instrument.currentPrice === null || isString(value.instrument.currentPrice)) ||
        !(value.instrument.observedAt === null || isDateString(value.instrument.observedAt)) ||
        !(value.rank === null || (isCount(value.rank) && value.rank > 0)) ||
        !(value.settledAt === null || isDateString(value.settledAt)) ||
        !isDateString(value.schedule.opensAt) || !(value.schedule.liveAt === null || isDateString(value.schedule.liveAt)) ||
        !isDateString(value.schedule.closesAt) ||
        !(value.settlement.value === null || isString(value.settlement.value)) ||
        !(value.settlement.source === null || isString(value.settlement.source))) return invalidResponse();

            return {
            ...(value as PracticeMyContest),

            predictionError:
                nullablePredictionError(value.predictionError),

            winnerEligible:
                nullableBoolean(value.winnerEligible),

            winnerConfiguration:
                parseWinnerConfiguration(
                    value.winnerConfiguration
                ),

            settlement:
                parseSettlement(value.settlement),
        };
}

function parseWalletTransaction(value: unknown): PracticeWalletTransaction {
    if (!isRecord(value) || !isString(value.id) || !["WELCOME", "ENTRY_RESERVED", "ENTRY_SETTLED", "REWARD_CREDITED", "ENTRY_REFUNDED"].includes(String(value.type)) ||
        !isUsdtAmount(value.amount) || !isSignedUsdtAmount(value.availableDelta) || !isSignedUsdtAmount(value.reservedDelta) ||
        !isDateString(value.createdAt) || !(value.entryId === null || isString(value.entryId))) return invalidResponse();
    if (value.contest !== null && (!isRecord(value.contest) || !isString(value.contest.publicId) || !isString(value.contest.title))) return invalidResponse();
    return value as PracticeWalletTransaction;
}

// ========================================
// Secure API request
// ========================================

type RequestOptions = {
    method?: "GET" | "POST";
    payload?: JoinContestRequest;
    signal?: AbortSignal;
    retry?: boolean;
};

async function request(
    path: string,
    options: RequestOptions = {}
): Promise<unknown> {
    const method = options.method ?? "GET";
    const isMutation = method === "POST";

    const signal = options.signal
        ? AbortSignal.any([
            options.signal,
            AbortSignal.timeout(35000),
        ])
        : AbortSignal.timeout(35000);

    let response: Response;

    try {
        response = await fetch(path, {
            method,
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",

            headers: {
                Accept: "application/json",
                ...(isMutation
                    ? {
                        "Content-Type":
                            "application/json",
                    }
                    : {}),
            },

            body: isMutation
                ? JSON.stringify(options.payload)
                : undefined,

            signal,
        });
    } catch {
        throw new PracticeApiError(
            isMutation
                ? "Unable to confirm your contest entry. Check participation before trying again."
                : "Unable to connect to the Practice service.",
            "NETWORK_ERROR",
            0,
            isMutation
        );
    }

    // Recover expired sessions only for GET requests.
    // Never automatically replay a join mutation.

    if (
        response.status === 401 &&
        !isMutation &&
        options.retry !== false &&
        !signal.aborted
    ) {
        const user = await restoreAuthSession();

        if (user && !signal.aborted) {
            return request(path, {
                ...options,
                retry: false,
            });
        }
    }

    let result: unknown;

    try {
        result = await response.json();
    } catch {
        throw new PracticeApiError(
            "Invalid Practice service response.",
            "INVALID_RESPONSE",
            response.status,
            isMutation
        );
    }

    if (!isRecord(result)) {
        throw new PracticeApiError(
            "Invalid Practice service response.",
            "INVALID_RESPONSE",
            response.status,
            isMutation
        );
    }

    if (!response.ok || result.success !== true) {
        const error = isRecord(result.error)
            ? result.error
            : null;

        throw new PracticeApiError(
            typeof error?.message === "string"
                ? error.message
                : "Unable to complete your request.",

            typeof error?.code === "string"
                ? error.code
                : "REQUEST_FAILED",

            response.status,

            isMutation && (
                response.status >= 500 ||
                response.status === 408 ||
                response.ok
            )
        );
    }

    return result.data;
}

// ========================================
// Public Practice API client
// ========================================

export const practiceApi = {
    async getWallet(
        signal?: AbortSignal
    ): Promise<PracticeWallet> {
        const data = await request(
            "/api/dashboard/wallet/practice",
            { signal }
        );

        return parsePracticeWallet(data);
    },

    async getParticipation(
        publicId: string,
        signal?: AbortSignal
    ): Promise<ContestParticipation> {
        validatePublicId(publicId);

        const data = await request(
            `/api/dashboard/contests/${encodeURIComponent(publicId)}/participation`,
            { signal }
        );

        return parseParticipation(data, publicId);
    },

    async joinContest(
        publicId: string,
        predictionValue: string
    ): Promise<JoinContestResponse> {
        validatePublicId(publicId);

        if (
            typeof predictionValue !== "string" ||
            !/^\d{1,12}(?:\.\d{1,4})?$/.test(predictionValue) ||
            /^0(?:\.0+)?$/.test(predictionValue)
        ) {
            throw new PracticeApiError(
                "Please enter a valid prediction.",
                "INVALID_PREDICTION",
                400
            );
        }

        const data = await request(
            `/api/dashboard/contests/${encodeURIComponent(publicId)}/join`,
            {
                method: "POST",
                payload: { predictionValue },
                retry: false,
            }
        );

        try {
            if (!isRecord(data)) {
                return invalidResponse();
            }

            const participation = parseParticipation(
                data.participation,
                publicId
            );

            if (!participation.participation) {
                return invalidResponse();
            }

            return { participation };
        } catch {
            throw new PracticeApiError(
                "Unable to confirm your contest entry. Check participation before trying again.",
                "INVALID_RESPONSE",
                502,
                true
            );
        }
    },

    async getMyContests(status = "ALL"): Promise<PracticeMyContest[]> {
        if (!["ALL", "ACTIVE", "WON", "LOST", "CANCELLED"].includes(status)) {
            throw new PracticeApiError("Invalid contest status.", "VALIDATION_ERROR", 400);
        }
        const data = await request(`/api/dashboard/my-contests?status=${encodeURIComponent(status)}`);
        if (!isRecord(data) || !Array.isArray(data.entries)) return invalidResponse();
        return data.entries.map(parseMyContest);
    },

    async getWalletTransactions(page = 1, pageSize = 20): Promise<{ transactions: PracticeWalletTransaction[]; pagination: { page: number; pageSize: number; total: number; totalPages: number } }> {
        if (!Number.isSafeInteger(page) || page < 1 || page > 10000 || !Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 100) {
            throw new PracticeApiError("Invalid pagination.", "VALIDATION_ERROR", 400);
        }
        const data = await request(`/api/dashboard/wallet/practice/transactions?page=${page}&pageSize=${pageSize}`);
        if (!isRecord(data) || !Array.isArray(data.transactions) || !isRecord(data.pagination) ||
            !isCount(data.pagination.page) || !isCount(data.pagination.pageSize) || !isCount(data.pagination.total) || !isCount(data.pagination.totalPages)) return invalidResponse();
        return { transactions: data.transactions.map(parseWalletTransaction), pagination: data.pagination as { page: number; pageSize: number; total: number; totalPages: number } };
    },
};
