"use client";

import { useState, type ReactNode } from "react";

import Link from "next/link";

import { useProfile } from "@/hooks/useProfile";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  LayoutDashboard,
  UserRound,
  Trophy,
  Wallet,
  LogOut,
  ArrowUpRight,
  GraduationCap,
  LockKeyhole,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { useParticipationMode } from "@/hooks/useParticipationMode";

import { routes } from "@/config/routes";
import { participationTheme } from "@/config/participation-theme";

import { maskMobile } from "@/lib/auth-validation";

const navigation = [
  {
    label: "Dashboard",
    href: routes.dashboard,
    icon: LayoutDashboard,
  },
  {
    label: "My Profile",
    href: routes.profile,
    icon: UserRound,
  },
  {
    label: "Contests",
    href: routes.dashboardContests,
    icon: Trophy,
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
];

interface ProtectedLayoutProps {
  children: ReactNode;
}

export default function ProtectedLayout({
  children,
}: ProtectedLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [accountMenuOpen, setAccountMenuOpen] =
  useState(false);

const isContestDetailsPage = pathname.startsWith(
  `${routes.dashboardContests}/`
);

  const { user, logout } = useAuth();

  const {
    displayName,
    avatarInitials,
  } = useProfile();

  const {
    mode,
    config,
    isPracticeMode,
  } = useParticipationMode();

  const theme = participationTheme[mode];

  const ModeIcon = isPracticeMode
    ? GraduationCap
    : LockKeyhole;

const handleLogout = async () => {
  try {
    await logout();

    router.replace(routes.home);
  } catch {
    window.alert(
      "Unable to logout securely. Please try again."
    );
  }
};

  return (
    <main className="min-h-[70vh] w-full bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto grid w-full max-w-[1600px] items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">

        {/* Account Sidebar */}

<aside
  className={`min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm ${
    isContestDetailsPage
      ? "p-3 lg:p-4"
      : "p-4"
  }`}
>

  {isContestDetailsPage && (
    <button
      type="button"
      aria-expanded={accountMenuOpen}
      aria-controls="contest-account-navigation"
      onClick={() =>
        setAccountMenuOpen((previous) => !previous)
      }
className="flex w-full items-center justify-between gap-3 rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 lg:hidden"
    >
      <div className="flex min-w-0 items-center gap-3">

        <div
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold"
          style={{
            backgroundColor: theme.background,
            color: theme.color,
          }}
        >
          {avatarInitials}
        </div>

        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-[#081C2C]">
            My Account
          </p>

          <p className="mt-0.5 text-[10px] text-slate-500">
            Account navigation
          </p>
        </div>

      </div>

      {accountMenuOpen ? (
        <ChevronUp
          size={19}
          className="shrink-0 text-slate-500"
        />
      ) : (
        <ChevronDown
          size={19}
          className="shrink-0 text-slate-500"
        />
      )}
    </button>
  )}

  <div
    id="contest-account-navigation"
    className={
      isContestDetailsPage
        ? accountMenuOpen
          ? "mt-4 border-t border-slate-100 pt-4 lg:mt-0 lg:border-0 lg:pt-0"
          : "hidden lg:block"
        : ""
    }
  >

          {/* User Information */}

          <div className="flex items-center gap-3">

            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl transition-colors"
              style={{
                backgroundColor: theme.background,
                color: theme.color,
              }}
            >
              <span className="text-lg font-bold tracking-wide">
                {avatarInitials}
              </span>
            </div>

            <div className="min-w-0">

              <p
                title={displayName}
                className="truncate text-sm font-bold text-[#081C2C]"
              >
                {displayName}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {user
                  ? maskMobile(user.mobile)
                  : ""}
              </p>

            </div>

          </div>

          {/* Participation Mode Indicator */}

          <div
            className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-3 transition-colors ${theme.badgeClass}`}
          >
            <ModeIcon
              size={20}
              className="shrink-0"
            />

            <div className="min-w-0 flex-1">

              <p className="text-xs font-bold">
                {config.label}
              </p>

              <p className="mt-0.5 text-[10px] font-medium opacity-80">
                {isPracticeMode
                  ? "Virtual funds"
                  : "Currently unavailable"}
              </p>

            </div>

          </div>

          {/* Account Navigation */}

          <nav
            aria-label="Account navigation"
            className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-5 sm:grid-cols-4 lg:grid-cols-1"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                item.href === routes.dashboard
                  ? pathname === routes.dashboard
                  : pathname === item.href ||
                    pathname.startsWith(
                      `${item.href}/`
                    );

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={
                    active ? "page" : undefined
                  }
                  className={`flex min-w-0 items-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold transition-colors lg:gap-3 lg:text-sm ${
                    active
                      ? theme.activeNavClass
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon
                    size={19}
                    className="shrink-0"
                  />

                  <span className="truncate">
                    {item.label}
                  </span>

                </Link>
              );
            })}
          </nav>

          {/* Additional Actions */}

          <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4 lg:flex-col">

            <Link
              href={routes.home}
              className="flex flex-1 items-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold text-slate-600 hover:bg-slate-50 lg:text-sm"
            >
              <ArrowUpRight size={18} />

              Explore MarketPe
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="flex flex-1 items-center gap-2 rounded-xl px-3 py-3 text-xs font-semibold text-red-600 hover:bg-red-50 lg:text-sm"
            >
              <LogOut size={18} />

              Logout
            </button>

                    </div>

        </div>

        </aside>



        {/* Protected Page Content */}

        <div className="min-w-0">
          {children}
        </div>

      </div>

    </main>
  );
}
