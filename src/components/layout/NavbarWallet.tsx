"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Wallet,
  ChevronRight,
} from "lucide-react";

import { routes } from "@/config/routes";
import { formatContestAmount } from "@/lib/contest-presentation";
import { practiceApi } from "@/lib/practice-api";

export default function NavbarWallet() {
  const walletLabel = "Practice Wallet";
  const [balance, setBalance] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    void practiceApi.getWallet(controller.signal)
      .then((wallet) => {
        if (!controller.signal.aborted) setBalance(wallet.wallet.available);
      })
      .catch(() => {
        if (!controller.signal.aborted) setBalance(null);
      });
    return () => controller.abort();
  }, []);

  const theme = {
    container:
      "border-blue-100 bg-blue-50 hover:border-blue-300 hover:bg-blue-100",
    text: "text-blue-700",
  };

  return (
    <Link
      href={routes.wallet}
      aria-label={`Open ${walletLabel}${balance === null ? ", balance unavailable" : `, ${formatContestAmount(balance)} Demo USDT available`}`}
      className={`group flex h-9 shrink-0 items-center justify-center gap-2 rounded-xl border px-2 transition-colors sm:h-11 sm:gap-3 sm:px-3 ${theme.container}`}
    >
      <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white sm:h-7 sm:w-7">
        <Wallet
          size={18}
          className={theme.text}
        />
      </div>

      <div className="hidden flex-col min-[480px]:flex">
        <span
          className={`text-[10px] font-medium leading-tight ${theme.text}`}
        >
          {walletLabel}
        </span>

        <span
          className={`whitespace-nowrap text-xs font-bold leading-tight ${theme.text}`}
        >
          {balance === null ? "Balance unavailable" : `${formatContestAmount(balance)} Demo USDT`}
        </span>
      </div>

      <ChevronRight
        size={15}
        className={`hidden xl:block ${theme.text}`}
      />
    </Link>
  );
}
