
"use client";

import { useEffect, useState } from "react";

import {
  ShieldCheck,
  ArrowRight,
  LoaderCircle,
  ArrowLeft,
  RefreshCw,
  Info,
} from "lucide-react";

import OtpInput from "@/components/auth/OtpInput";

import { authConfig } from "@/config/auth";

import {
  maskMobile,
  isValidOtp,
} from "@/lib/auth-validation";

import {
  verifyDemoOtp,
  sendDemoOtp,
} from "@/lib/auth-demo";

interface OtpVerificationScreenProps {
  mobile: string;
  onBack: () => void;
  onSuccess: () => void;
}

export default function OtpVerificationScreen({
  mobile,
  onBack,
  onSuccess,
}: OtpVerificationScreenProps) {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [remaining, setRemaining] = useState<number>(
    authConfig.resendSeconds
  );

  const [timerVersion, setTimerVersion] = useState(0);

  const busy = loading || resending;

  useEffect(() => {
    const deadline =
      Date.now() + authConfig.resendSeconds * 1000;

    const timer = window.setInterval(() => {
      const seconds = Math.max(
        0,
        Math.ceil((deadline - Date.now()) / 1000)
      );

      setRemaining(seconds);

      if (seconds === 0) {
        window.clearInterval(timer);
      }
    }, 250);

    return () => window.clearInterval(timer);
  }, [timerVersion]);

  const handleVerify = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (busy) return;

    if (!isValidOtp(otp)) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await verifyDemoOtp(otp);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setOtp("");
      onSuccess();
    } catch {
      setError("Unable to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (remaining > 0 || busy) return;

    setResending(true);
    setError("");
    setMessage("");

    try {
      const result = await sendDemoOtp(mobile);

      if (!result.success) {
        setError(result.message);
        return;
      }

      setOtp("");
      setRemaining(authConfig.resendSeconds);
      setTimerVersion((previous) => previous + 1);
      setMessage(result.message);
    } catch {
      setError("Unable to resend demo OTP.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        disabled={busy}
        className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-[#00865D] disabled:opacity-50"
      >
        <ArrowLeft size={17} />
        Back
      </button>

      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE]">
        <ShieldCheck
          size={32}
          strokeWidth={1.8}
          className="text-[#00865D]"
        />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#081C2C]">
        Verify Your Mobile
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Enter the 6-digit verification code
        for your mobile number.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold text-[#081C2C]">
          {maskMobile(mobile)}
        </span>

        <button
          type="button"
          disabled={busy}
          onClick={onBack}
          className="text-xs font-bold text-[#00865D] hover:underline disabled:opacity-50"
        >
          Change Number
        </button>
      </div>

      <form
        onSubmit={handleVerify}
        noValidate
        className="mt-8"
      >
        <OtpInput
          value={otp}
          error={error}
          disabled={busy}
          onChange={(value) => {
            setOtp(value);
            setError("");
          }}
        />

        <div className="mt-5 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <Info
            size={17}
            className="mt-0.5 shrink-0 text-amber-600"
          />

          <p className="text-xs leading-5 text-amber-800">
            Demo OTP: <strong>{authConfig.demo.otp}</strong>.
            No SMS has been sent.
          </p>
        </div>

        <button
          type="submit"
          disabled={busy || otp.length !== 6}
          className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin motion-reduce:animate-none"
              />
              Verifying...
            </>
          ) : (
            <>
              Verify & Continue
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="text-xs text-slate-500">
          Didn&apos;t receive the code?
        </span>

        <button
          type="button"
          disabled={remaining > 0 || busy}
          onClick={handleResend}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00865D] disabled:cursor-not-allowed disabled:text-slate-400"
        >
          <RefreshCw
            size={14}
            className={resending ? "animate-spin motion-reduce:animate-none" : ""}
          />

          {resending
            ? "Resending..."
            : remaining > 0
            ? `Resend in 00:${String(remaining).padStart(2, "0")}`
            : "Resend OTP"}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className="mt-3 text-center text-xs text-[#00865D]"
        >
          {message}
        </p>
      )}
    </div>
  );
}
