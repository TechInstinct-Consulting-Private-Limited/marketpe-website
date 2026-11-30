
"use client";

import Link from "next/link";

import {
  ArrowLeft,
  Headset,
} from "lucide-react";

import AuthBrandPanel from
  "@/components/auth/AuthBrandPanel";

import AuthFlow from
  "@/components/auth/AuthFlow";

import { openSupport } from "@/lib/support";

export default function AuthLayout() {
  return (
    <main className="w-full bg-[#F5F7FA] px-3 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-12">

      <div className="mx-auto w-full max-w-[1200px]">

        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition-colors hover:text-[#00865D]"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="grid overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:rounded-3xl">

          <div className="hidden lg:block">
            <AuthBrandPanel />
          </div>

          <div className="flex min-w-0 flex-col justify-center px-5 py-8 sm:px-10 sm:py-12 lg:px-12 xl:px-16">

            <div className="mx-auto w-full max-w-[440px]">

              <AuthFlow />

              <div className="mt-8 border-t border-slate-200 pt-5">

                <button
                  type="button"
                  onClick={() => openSupport("account")}
                  className="mx-auto flex items-center justify-center gap-2 text-xs font-medium text-slate-500 transition-colors hover:text-[#00865D]"
                >
                  <Headset size={17} />
                  Need Help?
                </button>

              </div>

            </div>

          </div>

        </div>

        <p className="mt-6 text-center text-xs leading-6 text-slate-500">
          MarketPe · Explore. Predict. Progress.
        </p>

      </div>

    </main>
  );
}
