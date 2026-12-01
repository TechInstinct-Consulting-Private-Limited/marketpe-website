
import type {
  AuthUser,
  DemoSession,
} from "@/types/auth";

const SESSION_KEY = "marketpe:demo-session:v1";

const SESSION_DURATION =
  8 * 60 * 60 * 1000;

export function saveDemoSession(
  user: AuthUser
): void {
  if (typeof window === "undefined") return;

  const now = Date.now();

  const session: DemoSession = {
    version: 1,
    user,
    createdAt: now,
    expiresAt: now + SESSION_DURATION,
  };

  try {
    window.sessionStorage.setItem(
      SESSION_KEY,
      JSON.stringify(session)
    );
  } catch {
    // Session remains available in React memory
    // when browser storage is unavailable.
  }
}

export function clearDemoSession(): void {
  if (typeof window === "undefined") return;

  try {
    window.sessionStorage.removeItem(
      SESSION_KEY
    );
  } catch {
    // Browser storage may be unavailable.
  }
}

export function getDemoSession(): DemoSession | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored =
      window.sessionStorage.getItem(SESSION_KEY);

    if (!stored) return null;

    const session = JSON.parse(stored) as DemoSession;

    const user = session?.user;

    const valid =
      session?.version === 1 &&
      typeof session.createdAt === "number" &&
      Number.isFinite(session.createdAt) &&
      typeof session.expiresAt === "number" &&
      Number.isFinite(session.expiresAt) &&
      session.expiresAt > Date.now() &&
      session.expiresAt > session.createdAt &&
      user?.isDemo === true &&
      typeof user.id === "string" &&
      typeof user.name === "string" &&
      typeof user.mobile === "string" &&
      /^[6-9]\d{9}$/.test(user.mobile) &&
      ["pending", "verified", "rejected"].includes(
        user.kycStatus
      );

    if (!valid) {
      clearDemoSession();
      return null;
    }

    return session;
  } catch {
    clearDemoSession();
    return null;
  }
}
