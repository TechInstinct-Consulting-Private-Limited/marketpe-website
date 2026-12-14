
"use client";

import Link from "next/link";

import {
  ChevronRight,
  LogOut,
  LayoutDashboard,
  UserRound,
  Wallet,
  Trophy,
  Headset,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import {
  useParticipationMode,
} from "@/hooks/useParticipationMode";

import {
  mainNavigation,
  isNavigationActive,
} from "@/config/navigation";

import { routes } from "@/config/routes";

import { useAuth } from "@/hooks/useAuth";

import { useProfile } from "@/hooks/useProfile";

import {
  maskMobile,
} from "@/lib/auth-validation";

import { openSupport } from "@/lib/support";

interface MobileNavigationProps {
  isOpen: boolean;
  pathname: string;
  onClose: () => void;
  onLogout: () => void;
}

const accountLinks = [
  {
    label: "Contests",
    href: routes.dashboardContests,
    icon: Trophy,
  },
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
    label: "My Wallet",
    href: routes.wallet,
    icon: Wallet,
  },
];

export default function MobileNavigation({
  isOpen,
  pathname,
  onClose,
  onLogout,
}: MobileNavigationProps) {
  const reduceMotion = useReducedMotion();


  const {
  config,
  isPracticeMode,
} = useParticipationMode();

  const {
      user,
      isAuthenticated,
      isLoading,
  } = useAuth();

  const {
      displayName,
      avatarInitials,
  } = useProfile();

  const navigation = mainNavigation
    .filter(
      (item) =>
        !item.requiresAuth ||
        isAuthenticated
    )
    .map((item) => ({
      ...item,
      href: isAuthenticated
        ? item.authenticatedHref ?? item.href
        : item.href,
    }));

  return (
    <AnimatePresence>

      {isOpen && (
        <motion.div
          id="marketpe-mobile-navigation"
          initial={{
            opacity: 0,
            height: reduceMotion ? "auto" : 0,
          }}
          animate={{
            opacity: 1,
            height: "auto",
          }}
          exit={{
            opacity: 0,
            height: reduceMotion ? "auto" : 0,
          }}
          transition={{
            duration: reduceMotion ? 0 : 0.22,
          }}
          className="absolute inset-x-0 top-full overflow-hidden border-t border-slate-100 bg-white shadow-xl xl:hidden"
        >

            <div
              className={`overflow-y-auto p-4 ${
                !isLoading && isAuthenticated && user
                  ? "max-h-[calc(100dvh-136px)]"
                  : "max-h-[calc(100dvh-72px)]"
              }`}
            >

            {/* Authenticated User */}

            {isAuthenticated && user && (
              <div className="mb-4 flex items-center gap-3 rounded-xl border border-[#D5F0E5] bg-[#EAF9F2] p-4">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#062B36]">

                <span className="text-lg font-bold text-[#00BF83]">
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
                    {maskMobile(user.mobile)}
                  </p>

                    <p
                      className={`mt-1 text-[11px] font-semibold ${
                        isPracticeMode
                          ? "text-blue-700"
                          : "text-emerald-700"
                      }`}
                    >
                      {config.label}
                    </p>

                </div>

              </div>
            )}

            {/* Public Navigation */}

            <nav
              aria-label="Mobile main navigation"
              className="space-y-1"
            >

              {navigation.map((item) => {
                const Icon = item.icon;

                const active =
                  isNavigationActive(
                    pathname,
                    item.href
                  );

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={
                      active ? "page" : undefined
                    }
                    className={`flex min-h-[46px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                      active
                        ? "bg-[#E0F8EE] text-[#00865D]"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >

                    <Icon size={19} />

                    <span className="flex-1">
                      {item.label}
                    </span>

                    <ChevronRight size={16} />

                  </Link>
                );
              })}

            </nav>

            {/* Account Navigation */}

            {!isLoading && isAuthenticated && (
              <>

                <div className="my-4 border-t border-slate-100" />

                <p className="mb-2 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  My Account
                </p>

                <nav
                  aria-label="Mobile account navigation"
                  className="space-y-1"
                >

                  {accountLinks.map((item) => {
                    const Icon = item.icon;

                    const active =
                      isNavigationActive(
                        pathname,
                        item.href
                      );

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onClose}
                        aria-current={
                          active ? "page" : undefined
                        }
                        className={`flex min-h-[46px] items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                          active
                            ? "bg-[#E0F8EE] text-[#00865D]"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >

                        <Icon size={19} />

                        <span className="flex-1">
                          {item.label}
                        </span>

                        <ChevronRight size={16} />

                      </Link>
                    );
                  })}

                </nav>

              </>
            )}

            {/* Support */}

            <button
              type="button"
              onClick={() => {
                onClose();
                openSupport();
              }}
              className="mt-1 flex min-h-[46px] w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              <Headset size={19} />

              <span className="flex-1">
                Help & Support
              </span>

              <ChevronRight size={16} />

            </button>

            {/* Authentication Actions */}

            {!isLoading && (
              <div className="mt-4 border-t border-slate-100 pt-4">

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={onLogout}
                    className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-100"
                  >

                    <LogOut size={19} />

                    Logout

                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-3">

                    <Link
                      href={routes.login}
                      onClick={onClose}
                      className="flex min-h-[46px] items-center justify-center rounded-xl border border-[#00BF83] text-sm font-bold text-[#00865D]"
                    >
                      LOG IN
                    </Link>

                    <Link
                      href={routes.register}
                      onClick={onClose}
                      className="flex min-h-[46px] items-center justify-center rounded-xl bg-[#00BF83] text-sm font-bold text-[#062B36]"
                    >
                      REGISTER
                    </Link>

                  </div>
                )}

              </div>
            )}

          </div>

        </motion.div>
      )}

    </AnimatePresence>
  );
}
