
import {
  authApi,
  AuthApiError,
  type AuthenticatedSession,
} from "@/lib/auth-api";

import type { AuthUser } from "@/types/auth";

let pendingSessionRequest:
  | Promise<AuthUser | null>
  | null = null;

export function normalizeAuthUser(
  session: AuthenticatedSession
): AuthUser {
  if (
    session.authenticated !== true ||
    !session.user?.id ||
    !/^[6-9]\d{9}$/.test(session.user.mobile)
  ) {
    throw new Error("Invalid authenticated session.");
  }

  return {
    id: session.user.id,
    mobile: session.user.mobile,

    // Temporary display name until Profile API integration.
    name: "MarketPe User",

    // Never assume KYC verification.
    kycStatus: "unknown",

    isDemo: false,
  };
}

export function clearLegacyDemoSession(): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(
      "marketpe:demo-session:v1"
    );
  } catch {
    // Browser storage may be unavailable.
  }
}

function isUnauthorized(error: unknown): boolean {
  return (
    error instanceof AuthApiError &&
    error.status === 401
  );
}

async function loadSession(): Promise<AuthUser | null> {
  try {
    const session = await authApi.getSession();

    return normalizeAuthUser(session);
  } catch (error) {
    if (!isUnauthorized(error)) {
      throw error;
    }
  }

  // Access token may have expired.
  // Attempt refresh using the HttpOnly refresh cookie.

  try {
    const session = await authApi.refreshSession();

    return normalizeAuthUser(session);
  } catch (error) {
    if (isUnauthorized(error)) {
      return null;
    }

    throw error;
  }
}

export function restoreAuthSession(): Promise<AuthUser | null> {
  if (pendingSessionRequest) {
    return pendingSessionRequest;
  }

  pendingSessionRequest = loadSession().finally(() => {
    pendingSessionRequest = null;
  });

  return pendingSessionRequest;
}

export async function getAuthenticatedUser(): Promise<AuthUser> {
  const session = await authApi.getSession();

  return normalizeAuthUser(session);
}

export async function destroyAuthSession(): Promise<void> {
  // Avoid overlapping refresh and logout requests
  // within the same browser tab.
  if (pendingSessionRequest) {
    try {
      await pendingSessionRequest;
    } catch {
      // Continue with logout.
    }
  }

  const result = await authApi.logout();

  if (result.loggedOut !== true) {
    throw new Error("Unable to confirm logout.");
  }

  clearLegacyDemoSession();
}
