
"use client";

import Link from "next/link";

import {
  CheckCircle2,
  ArrowRight,
  Info,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

interface AuthSuccessScreenProps {
  isExistingUser: boolean;
  onRestart: () => void;
}

export default function AuthSuccessScreen({
  isExistingUser,
  onRestart,
}: AuthSuccessScreenProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="py-5 text-center">
      <motion.div
        initial={{
          opacity: 0,
          scale: reduceMotion ? 1 : 0.7,
        }}
        animate={{
          opacity: 1,
          scale: 1,
        }}
        transition={{
          duration: reduceMotion ? 0 : 0.4,
        }}
        className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#E0F8EE]"
      >
        <CheckCircle2
          size={52}
          strokeWidth={1.6}
          className="text-[#00865D]"
        />
      </motion.div>

      <h1 className="mt-7 text-3xl font-bold tracking-tight text-[#081C2C]">
        {isExistingUser
          ? "Demo Login Complete!"
          : "Demo Setup Complete!"}
      </h1>

      <p className="mt-4 text-sm leading-7 text-slate-500">
        {isExistingUser
          ? "You have successfully completed the demo MPIN unlock flow."
          : "You have completed the demo OTP, MPIN setup and KYC flow."}
      </p>

      <div className="mt-6 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-left">
        <Info
          size={18}
          className="mt-0.5 shrink-0 text-amber-600"
        />

        <p className="text-xs leading-6 text-amber-800">
          No real account, authenticated session,
          KYC approval or access token has been created.
        </p>
      </div>

      <Link
        href="/"
        className="mt-7 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695]"
      >
        Explore MarketPe
        <ArrowRight size={19} />
      </Link>

      <button
        type="button"
        onClick={onRestart}
        className="mt-5 text-sm font-semibold text-[#00865D] hover:underline"
      >
        Restart Demo
      </button>
    </div>
  );
}
