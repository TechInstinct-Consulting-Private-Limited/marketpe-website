
"use client";

import Link from "next/link";

import {
  ChevronDown,
  ChevronRight,
  ShieldCheck,
  ShieldAlert,
  LogOut,
} from "lucide-react";

import { useProfile } from "@/hooks/useProfile";

import { useParticipationMode } from "@/hooks/useParticipationMode";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import type { AuthUser } from "@/types/auth";

import {
  profileNavigation,
} from "@/config/navigation";

import {
  maskMobile,
} from "@/lib/auth-validation";

import { openSupport } from "@/lib/support";

interface ProfileDropdownProps {
  user: AuthUser;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
  onLogout: () => void;
}

export default function ProfileDropdown({
  user,
  isOpen,
  onToggle,
  onClose,
  onLogout,
}: ProfileDropdownProps) {
  const reduceMotion = useReducedMotion();


  const {
  profile,
  displayName,
  avatarInitials,
  isLoading: isProfileLoading,
  error: profileError,
} = useProfile();

const {
  config,
  isPracticeMode,
} = useParticipationMode();

const isKycVerified =
  profile?.user.kycVerified === true;


  return (
    <div className="sm:relative">

      <button
        type="button"
        onClick={onToggle}
        aria-label="Open account menu"
        aria-expanded={isOpen}
        aria-controls="navbar-profile-menu"
        className={`flex shrink-0 items-center gap-2 rounded-xl p-1.5 transition-colors ${
          isOpen
            ? "bg-[#E0F8EE]"
            : "hover:bg-slate-100"
        }`}
      >

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#062B36] sm:h-10 sm:w-10">

        <span className="text-xs font-bold tracking-wide text-white">
          {avatarInitials}
        </span>

        </div>

        <div className="hidden max-w-[125px] text-left 2xl:block">

          <p
            title={displayName}
            className="truncate text-xs font-bold text-[#081C2C]"
          >
            {displayName}
          </p>

          <p className="mt-0.5 text-[10px] text-slate-500">
            My Account
          </p>

        </div>

        <ChevronDown
          size={16}
          className={`hidden text-slate-500 transition-transform sm:block ${
            isOpen ? "rotate-180" : ""
          }`}
        />

      </button>

      <AnimatePresence>

        {isOpen && (
          <motion.section
            id="navbar-profile-menu"
            aria-label="Account menu"
            initial={{
              opacity: 0,
              y: reduceMotion ? 0 : -8,
              scale: reduceMotion ? 1 : 0.98,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: reduceMotion ? 0 : -8,
              scale: reduceMotion ? 1 : 0.98,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.18,
            }}
            className="absolute right-3 top-[calc(100%+8px)] z-[70] max-h-[calc(100dvh-90px)] w-[calc(100vw-24px)] max-w-[320px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl sm:right-0 sm:top-[calc(100%+14px)] sm:w-[320px]"
          >

            {/* Profile Header */}

            <div className="relative isolate overflow-hidden bg-[#062B36] p-5">

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-16 -z-10 h-40 w-40 rounded-full bg-[#00BF83]/20 blur-3xl"
              />

              <div className="flex items-center gap-3">

                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10">

                    <span className="text-xl font-bold tracking-wide text-[#00BF83]">
                      {avatarInitials}
                    </span>

                </div>

                <div className="min-w-0">

                  <h2
                    title={displayName}
                    className="truncate text-sm font-bold text-white"
                  >
                    {displayName}
                  </h2>

                  <p className="mt-1 text-xs text-slate-300">
                    {maskMobile(user.mobile)}
                  </p>

                <div className="mt-2 flex items-center gap-1.5">

                  {isProfileLoading && !profile ? (

                    <span className="text-[11px] font-medium text-slate-300">
                      Checking verification...
                    </span>

                  ) : profileError || !profile ? (

                    <span className="text-[11px] font-medium text-slate-300">
                      Verification status unavailable
                    </span>

                  ) : isKycVerified ? (

                    <>
                      <ShieldCheck
                        size={13}
                        className="text-[#00BF83]"
                      />

                      <span className="text-[11px] font-semibold text-[#00BF83]">
                        KYC Verified
                      </span>
                    </>

                  ) : (

                    <>
                      <ShieldAlert
                        size={13}
                        className="text-amber-400"
                      />

                      <span className="text-[11px] font-semibold text-amber-400">
                        KYC Not Verified
                      </span>
                    </>

                  )}

                </div>

                </div>

              </div>

            </div>

            {/* Navigation Links */}

            <nav
              aria-label="Profile navigation"
              className="space-y-1 p-3"
            >

              {profileNavigation.map((item) => {
                const Icon = item.icon;

                const itemClass =
                  "flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium";

                const content = (
                  <>
                    <Icon
                      size={18}
                      className="shrink-0 text-slate-500"
                    />

                    <span className="flex-1">
                      {item.label}
                    </span>

                    {item.comingSoon ? (
                      <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-500">
                        Soon
                      </span>
                    ) : (
                      <ChevronRight
                        size={15}
                        className="text-slate-400"
                      />
                    )}
                  </>
                );

                if (item.comingSoon) {
                  return (
                    <div
                      key={item.label}
                      aria-disabled="true"
                      className={`${itemClass} cursor-default text-slate-400`}
                    >
                      {content}
                    </div>
                  );
                }

                if (item.supportTopic) {
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        onClose();
                        openSupport(item.supportTopic);
                      }}
                      className={`${itemClass} text-slate-700 transition-colors hover:bg-[#EAF9F2] hover:text-[#00865D]`}
                    >
                      {content}
                    </button>
                  );
                }

                if (item.href) {
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={onClose}
                      className={`${itemClass} text-slate-700 transition-colors hover:bg-[#EAF9F2] hover:text-[#00865D]`}
                    >
                      {content}
                    </Link>
                  );
                }

                return null;
              })}

            </nav>

            {/* Logout */}

            <div className="border-t border-slate-100 p-3">

              <button
                type="button"
                onClick={onLogout}
                className="flex min-h-[44px] w-full items-center gap-3 rounded-xl bg-red-50 px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-100"
              >
                <LogOut size={18} />

                Logout
              </button>

            </div>

            <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center">

              <div className="flex items-center justify-center gap-1.5">

                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    isPracticeMode
                      ? "bg-blue-500"
                      : "bg-emerald-500"
                  }`}
                />

                <span
                  className={`text-[11px] font-semibold ${
                    isPracticeMode
                      ? "text-blue-700"
                      : "text-emerald-700"
                  }`}
                >
                  {config.label}
                </span>

              </div>

              <p className="mt-1 text-[10px] text-slate-500">
                {isPracticeMode
                  ? "Virtual funds. No real-money transactions."
                  : "MarketPe Account"}
              </p>

            </div>

          </motion.section>
        )}

      </AnimatePresence>

    </div>
  );
}
