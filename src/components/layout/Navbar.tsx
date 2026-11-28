
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import BrandLogo from "@/components/common/BrandLogo";

const navigation = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Markets",
    href: "/#markets",
  },
  {
    label: "Contests",
    href: "/#contests",
  },
  {
    label: "Leaderboard",
    href: "/#leaderboard",
  },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] =
    useState(false);

  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">

      {/* Main Navbar */}
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Brand Logo */}
        <BrandLogo />

        {/* Desktop Navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-8 lg:flex"
        >
          {navigation.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="group relative py-6 text-[14px] font-semibold text-slate-700 transition-colors hover:text-[#00865D]"
            >
              {item.label}

              <span className="absolute bottom-3 left-0 h-[2px] w-0 rounded-full bg-[#00BF83] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        {/* Desktop Authentication Buttons */}
        <div className="hidden items-center gap-3 lg:flex">

          <Link
            href="/login"
            className="flex h-10 items-center justify-center rounded-lg border border-[#00BF83] px-6 text-[13px] font-bold text-[#00865D] transition-colors hover:bg-[#E8FBF4]"
          >
            LOG IN
          </Link>

          <Link
            href="/register"
            className="flex h-10 items-center justify-center rounded-lg bg-[#00BF83] px-6 text-[13px] font-bold text-[#062B36] transition-colors hover:bg-[#00A872]"
          >
            REGISTER
          </Link>

        </div>

        {/* Mobile Navigation Controls */}
        <div className="flex items-center gap-3 lg:hidden">

          <Link
            href="/login"
            className="flex h-9 items-center justify-center rounded-md bg-[#00BF83] px-4 text-xs font-bold text-[#062B36]"
          >
            LOG IN
          </Link>

          <button
            type="button"
            aria-label={
              mobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() =>
              setMobileMenuOpen(!mobileMenuOpen)
            }
            className="flex h-10 w-10 items-center justify-center rounded-lg text-[#081C2C] transition-colors hover:bg-slate-100"
          >
            {mobileMenuOpen ? (
              <X size={25} />
            ) : (
              <Menu size={25} />
            )}
          </button>

        </div>
      </div>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{
              opacity: 0,
              height: 0,
            }}
            animate={{
              opacity: 1,
              height: "auto",
            }}
            exit={{
              opacity: 0,
              height: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.25,
            }}
            className="overflow-hidden border-t border-slate-200 bg-white lg:hidden"
          >
            <div className="space-y-1 p-4">

              {navigation.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() =>
                    setMobileMenuOpen(false)
                  }
                  className="flex items-center justify-between rounded-lg px-4 py-3 text-sm font-semibold text-[#081C2C] transition-colors hover:bg-[#E8FBF4] hover:text-[#00865D]"
                >
                  {item.label}

                  <ChevronRight
                    size={16}
                    className="text-slate-400"
                  />
                </Link>
              ))}

              <div className="mt-4 border-t border-slate-200 pt-4">

                <Link
                  href="/register"
                  onClick={() =>
                    setMobileMenuOpen(false)
                  }
                  className="flex w-full items-center justify-center rounded-lg bg-[#00BF83] py-3 text-sm font-bold text-[#062B36]"
                >
                  CREATE ACCOUNT
                </Link>

              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

    </header>
  );
}
