
import {
  routes,
  isProtectedRoute,
} from "@/config/routes";

export function getSafeRedirect(
  value: string | null | undefined
): string {
  if (!value) {
    return routes.dashboard;
  }

  if (
    !value.startsWith("/") ||
    value.startsWith("//") ||
    value.includes("\\") ||
    /[\u0000-\u001F\u007F]/.test(value)
  ) {
    return routes.dashboard;
  }

  try {
    const base = "https://marketpe.invalid";

    const parsed = new URL(value, base);

    if (parsed.origin !== base) {
      return routes.dashboard;
    }

    if (!isProtectedRoute(parsed.pathname)) {
      return routes.dashboard;
    }

    return (
      parsed.pathname +
      parsed.search +
      parsed.hash
    );
  } catch {
    return routes.dashboard;
  }
}

export function createLoginRedirect(
  destination: string
): string {
  const safeDestination =
    getSafeRedirect(destination);

  return `${routes.login}?redirect=${encodeURIComponent(
    safeDestination
  )}`;
}
