
"use client";

import type { ReactNode } from "react";

import Link from "next/link";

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
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import { routes } from "@/config/routes";

import {
  maskMobile,
} from "@/lib/auth-validation";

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

  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();

    router.replace(routes.home);
  };

  return (
    <main className="min-h-[70vh] w-full bg-[#F5F7FA] px-3 py-6 sm:px-6 lg:px-8">

      <div className="mx-auto grid w-full max-w-[1600px] items-start gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">

        <aside className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

          <div className="flex items-center gap-3">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#E0F8EE]">

              <UserRound
                size={25}
                className="text-[#00865D]"
              />

            </div>

            <div className="min-w-0">

              <p className="truncate text-sm font-bold text-[#081C2C]">
                {user?.name}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {user
                  ? maskMobile(user.mobile)
                  : ""}
              </p>

            </div>

          </div>

          <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2.5">

            <ShieldCheck
              size={17}
              className="shrink-0 text-[#00865D]"
            />

            <span className="text-xs font-semibold text-[#00865D]">
              Demo Account
            </span>

          </div>

          <nav
            aria-label="Account navigation"
            className="mt-5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-5 sm:grid-cols-4 lg:grid-cols-1"
          >
            {navigation.map((item) => {
              const Icon = item.icon;

              const active =
                pathname === item.href ||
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
                      ? "bg-[#E0F8EE] text-[#00865D]"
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

        </aside>

        <div className="min-w-0">
          {children}
        </div>

      </div>

    </main>
  );
}
