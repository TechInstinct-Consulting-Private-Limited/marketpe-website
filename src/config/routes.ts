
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

  onboarding: "/onboarding",
  digilockerCallback: "/kyc/digilocker/callback",

} as const;

export const protectedRoutes = [
    routes.dashboard,
    routes.profile,
    routes.myContests,
    routes.wallet,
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
