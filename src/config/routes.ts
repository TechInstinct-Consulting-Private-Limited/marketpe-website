
export const routes = {
  home: "/",

  // Public routes
  markets: "/markets",
  contests: "/contests",
  leaderboard: "/leaderboard",
  downloadApp: "/download-app",

  // Authentication routes
  login: "/login",
  register: "/register",



  // Protected routes
  dashboard: "/dashboard",
  profile: "/profile",
  myContests: "/my-contests",
  wallet: "/wallet",
  dashboardContests: "/dashboard/contests",
  dashboardContest: (publicId: string) =>
    `/dashboard/contests/${encodeURIComponent(publicId)}`,

  onboarding: "/onboarding",
  digilockerCallback: "/kyc/digilocker/callback",

} as const;

export const protectedRoutes = [
    routes.dashboard,
    routes.profile,
    routes.myContests,
    routes.wallet,
    routes.dashboardContests,
    routes.onboarding,
    routes.digilockerCallback,
] as const;

export const authRoutes = [
  routes.login,
  routes.register,
] as const;

export function isProtectedRoute(
  pathname: string
): boolean {
  if (
    pathname.startsWith(`${routes.dashboardContests}/`)
  ) {
    const publicId = pathname.slice(
      routes.dashboardContests.length + 1
    );

    return /^[a-z0-9][a-z0-9-]{2,79}$/i.test(publicId);
  }

  return protectedRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
}

export function isAuthRoute(
  pathname: string
): boolean {
  return authRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
}
