import { AuthApiError } from "@/lib/auth-api";
import { restoreAuthSession } from "@/lib/auth-session";

import type {
    UserProfile,
} from "@/types/profile";

const UUID_PATTERN =
    /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

const MOBILE_PATTERN = /^[6-9]\d{9}$/;

export class ProfileApiError extends Error {
    constructor(
        message: string,
        public readonly code: string,
        public readonly status: number
    ) {
        super(message);
        this.name = "ProfileApiError";
    }
}

function isRecord(
    value: unknown
): value is Record<string, unknown> {
    return (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
    );
}

function isNonNegativeInteger(
    value: unknown
): value is number {
    return (
        typeof value === "number" &&
        Number.isSafeInteger(value) &&
        value >= 0
    );
}

function invalidResponse(): never {
    throw new ProfileApiError(
        "Invalid profile service response.",
        "INVALID_RESPONSE",
        502
    );
}

function validateProfile(
    result: unknown,
    expectedUserId: string
): UserProfile {
    if (!isRecord(result)) {
        invalidResponse();
    }

    const user = result.user;
    const stats = result.stats;

    if (!isRecord(user) || !isRecord(stats)) {
        invalidResponse();
    }

    if (
        typeof user.id !== "string" ||
        !UUID_PATTERN.test(user.id) ||
        user.id !== expectedUserId ||
        typeof user.displayName !== "string" ||
        !user.displayName.trim() ||
        typeof user.avatarInitials !== "string" ||
        !user.avatarInitials.trim() ||
        typeof user.mobile !== "string" ||
        !MOBILE_PATTERN.test(user.mobile) ||
        typeof user.joinedAt !== "string" ||
        !Number.isFinite(Date.parse(user.joinedAt)) ||
        user.mobileVerified !== true ||
        typeof user.kycVerified !== "boolean" ||
        typeof user.walletLinked !== "boolean"
    ) {
        invalidResponse();
    }

    if (
        !isNonNegativeInteger(stats.totalContests) ||
        !isNonNegativeInteger(stats.activeContests) ||
        !isNonNegativeInteger(stats.wonContests) ||
        !isNonNegativeInteger(stats.lostContests) ||
        !isNonNegativeInteger(stats.winRate) ||
        stats.winRate > 100 ||
        !isNonNegativeInteger(stats.totalRewardCredits)
    ) {
        invalidResponse();
    }

    return {
        user: {
            id: user.id,
            displayName: user.kycVerified
                ? user.displayName.trim()
                : "MarketPe User",
            avatarInitials: user.kycVerified
                ? user.avatarInitials
                : "MP",
            mobile: user.mobile,
            joinedAt: user.joinedAt,
            mobileVerified: user.mobileVerified,
            kycVerified: user.kycVerified,
            walletLinked: user.walletLinked,
        },

        stats: {
            totalContests: stats.totalContests,
            activeContests: stats.activeContests,
            wonContests: stats.wonContests,
            lostContests: stats.lostContests,
            winRate: stats.winRate,
            totalRewardCredits: stats.totalRewardCredits,
        },
    };
}

async function sendRequest(): Promise<Response> {
    try {
        return await fetch("/api/profile/me", {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            redirect: "error",

            headers: {
                Accept: "application/json",
            },

            signal: AbortSignal.timeout(35000),
        });
    } catch {
        throw new ProfileApiError(
            "Unable to connect to the profile service.",
            "NETWORK_ERROR",
            0
        );
    }
}

async function getMe(
    expectedUserId: string
): Promise<UserProfile> {
    if (!UUID_PATTERN.test(expectedUserId)) {
        throw new ProfileApiError(
            "Invalid user session.",
            "SESSION_INVALID",
            401
        );
    }

    let response = await sendRequest();

    // Restore the existing session and retry once.
    if (response.status === 401) {
        try {
            const user = await restoreAuthSession();

            if (!user || user.id !== expectedUserId) {
                throw new ProfileApiError(
                    "Your session has expired or changed.",
                    "SESSION_INVALID",
                    401
                );
            }
        } catch (error) {
            if (error instanceof ProfileApiError) {
                throw error;
            }

            if (
                error instanceof AuthApiError &&
                error.status === 401
            ) {
                throw new ProfileApiError(
                    "Your session has expired. Please sign in again.",
                    "SESSION_INVALID",
                    401
                );
            }

            throw new ProfileApiError(
                "Unable to restore your session.",
                "SESSION_RESTORE_FAILED",
                503
            );
        }

        response = await sendRequest();
    }

    let result: unknown;

    try {
        result = await response.json();
    } catch {
        invalidResponse();
    }

    if (!response.ok || !isRecord(result) ||
        result.success !== true) {

        const error =
            isRecord(result) && isRecord(result.error)
                ? result.error
                : null;

        throw new ProfileApiError(
            typeof error?.message === "string"
                ? error.message
                : "Unable to load your profile.",

            typeof error?.code === "string"
                ? error.code
                : "PROFILE_REQUEST_FAILED",

            response.ok ? 502 : response.status
        );
    }

    return validateProfile(
        result.data,
        expectedUserId
    );
}

export const profileApi = {
    getMe,
};