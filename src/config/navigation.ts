
import {
  House,
  ChartCandlestick,
  Trophy,
  Medal,
  LayoutDashboard,
  UserRound,
  Wallet,
  History,
  ShieldCheck,
  Settings,
  Headset,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

import { routes } from "@/config/routes";

export interface NavigationItem {
  label: string;
  href: string;
  authenticatedHref?: string;
  icon: LucideIcon;
  requiresAuth?: boolean;
}

export interface ProfileNavigationItem {
  label: string;
  icon: LucideIcon;
  href?: string;
  comingSoon?: boolean;
  supportTopic?: string;
}

export const mainNavigation: NavigationItem[] = [
  {
    label: "Home",
    href: routes.home,
    icon: House,
  },
  {
    label: "Markets",
    href: routes.markets,
    icon: ChartCandlestick,
  },
  {
    label: "Contests",
    href: routes.contests,
    authenticatedHref: routes.dashboardContests,
    icon: Trophy,
  },
  {
    label: "My Contests",
    href: routes.myContests,
    icon: Trophy,
    requiresAuth: true,
  },
  {
    label: "Leaderboard",
    href: routes.leaderboard,
    icon: Medal,
  },
];

export const profileNavigation: ProfileNavigationItem[] = [
  {
    label: "My Dashboard",
    href: routes.dashboard,
    icon: LayoutDashboard,
  },
  {
    label: "My Profile",
    href: routes.profile,
    icon: UserRound,
  },
  {
    label: "My Contests",
    href: routes.myContests,
    icon: Trophy,
  },
  {
    label: "My Wallet",
    href: routes.wallet,
    icon: Wallet,
  },
  {
    label: "Transaction History",
    icon: History,
    comingSoon: true,
  },
  {
    label: "KYC Status",
    icon: ShieldCheck,
    comingSoon: true,
  },
  {
    label: "Account Settings",
    icon: Settings,
    comingSoon: true,
  },
  {
    label: "Help & Support",
    icon: Headset,
    supportTopic: "home",
  },
];

export function isNavigationActive(
  pathname: string,
  href: string
): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  if (href === routes.dashboard) {
    return pathname === routes.dashboard;
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}
