
import "server-only";

import { cookies } from "next/headers";

const IS_PRODUCTION =
    process.env.NODE_ENV === "production";

const ACCESS_COOKIE_NAME = IS_PRODUCTION
    ? "__Host-marketpe-access"
    : "marketpe-access";

const REFRESH_COOKIE_NAME = IS_PRODUCTION
    ? "__Host-marketpe-refresh"
    : "marketpe-refresh";

const ACCESS_TOKEN_PATTERN =
    /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

const REFRESH_TOKEN_PATTERN =
    /^[A-Za-z0-9_-]{64}$/;

const REFRESH_COOKIE_MAX_AGE =
    60 * 60 * 24 * 30;

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: IS_PRODUCTION,
    sameSite: "strict" as const,
    path: "/",
};

type AuthTokens = {
    token: string;
    refreshToken: string;
    accessTokenExpiresAt: string;
};

// ========================================
// Read Authentication Cookies
// ========================================

export async function getAuthCookies() {
    const cookieStore = await cookies();

    const accessToken =
        cookieStore.get(
            ACCESS_COOKIE_NAME
        )?.value;

    const refreshToken =
        cookieStore.get(
            REFRESH_COOKIE_NAME
        )?.value;

    return {
        accessToken:
            accessToken &&
            ACCESS_TOKEN_PATTERN.test(accessToken)
                ? accessToken
                : null,

        refreshToken:
            refreshToken &&
            REFRESH_TOKEN_PATTERN.test(refreshToken)
                ? refreshToken
                : null,
    };
}

// ========================================
// Store Authentication Cookies
// ========================================

export async function setAuthCookies(
    tokens: AuthTokens
): Promise<void> {
    if (
        typeof tokens.token !== "string" ||
        !ACCESS_TOKEN_PATTERN.test(tokens.token) ||
        typeof tokens.refreshToken !== "string" ||
        !REFRESH_TOKEN_PATTERN.test(
            tokens.refreshToken
        )
    ) {
        throw new Error(
            "Invalid authentication tokens."
        );
    }

    const expiresAt = new Date(
        tokens.accessTokenExpiresAt
    ).getTime();

    const accessMaxAge = Math.floor(
        (expiresAt - Date.now()) / 1000
    );

    if (
        !Number.isFinite(accessMaxAge) ||
        accessMaxAge <= 0
    ) {
        throw new Error(
            "Invalid access token expiration."
        );
    }

    const cookieStore = await cookies();

    cookieStore.set(
        ACCESS_COOKIE_NAME,
        tokens.token,
        {
            ...COOKIE_OPTIONS,
            maxAge: accessMaxAge,
        }
    );

    cookieStore.set(
        REFRESH_COOKIE_NAME,
        tokens.refreshToken,
        {
            ...COOKIE_OPTIONS,
            maxAge: REFRESH_COOKIE_MAX_AGE,
        }
    );
}

// ========================================
// Clear Authentication Cookies
// ========================================

export async function clearAuthCookies(): Promise<void> {
    const cookieStore = await cookies();

    cookieStore.set(
        ACCESS_COOKIE_NAME,
        "",
        {
            ...COOKIE_OPTIONS,
            maxAge: 0,
        }
    );

    cookieStore.set(
        REFRESH_COOKIE_NAME,
        "",
        {
            ...COOKIE_OPTIONS,
            maxAge: 0,
        }
    );
}
