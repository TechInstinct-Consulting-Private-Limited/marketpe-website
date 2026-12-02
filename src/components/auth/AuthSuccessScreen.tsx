
"use client";

import { useRef, useState } from "react";

import {
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import { useAuth } from "@/hooks/useAuth";

interface AuthSuccessScreenProps {
  isExistingUser: boolean;
}

export default function AuthSuccessScreen({
  isExistingUser,
}: AuthSuccessScreenProps) {
  const reduceMotion = useReducedMotion();

  const { login } = useAuth();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const requestInProgress = useRef(false);

  const handleContinue = async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    setError("");
    setLoading(true);

    try {
      // Confirm the actual backend session.
      // GuestGuard handles the redirect.
      await login();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to access your account. Please try again."
      );
    } finally {
      requestInProgress.current = false;
      setLoading(false);
    }
  };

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
          ? "Welcome Back!"
          : "You’re All Set!"}
      </h1>

      <p className="mt-4 text-sm leading-7 text-slate-500">
        Your authentication is complete.
        You can now securely access your
        MarketPe account.
      </p>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-left">
        <ShieldCheck
          size={22}
          className="mt-0.5 shrink-0 text-[#00865D]"
        />

        <div>
          <p className="text-xs font-bold text-[#00865D]">
            Secure Login Successful
          </p>

          <p className="mt-1 text-xs leading-6 text-slate-600">
            Your account session has been securely
            established. You are ready to continue
            to MarketPe.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleContinue}
        disabled={loading}
        className="mt-7 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <LoaderCircle
              size={19}
              className="animate-spin motion-reduce:animate-none"
            />
            Opening your account...
          </>
        ) : (
          <>
            Continue to My Account
            <ArrowRight size={19} />
          </>
        )}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-3 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
