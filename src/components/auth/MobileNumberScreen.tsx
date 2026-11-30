
"use client";

import { useState } from "react";

import {
  Smartphone,
  ArrowRight,
  LoaderCircle,
  Info,
} from "lucide-react";

import MobileNumberInput from
  "@/components/auth/MobileNumberInput";

import { isValidMobile } from "@/lib/auth-validation";
import { authConfig } from "@/config/auth";

interface MobileNumberScreenProps {
  mobile: string;
  onMobileChange: (mobile: string) => void;
  onContinue: () => Promise<void>;
}

export default function MobileNumberScreen({
  mobile,
  onMobileChange,
  onContinue,
}: MobileNumberScreenProps) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (loading) return;

    if (!isValidMobile(mobile)) {
      setError(
        "Please enter a valid 10-digit mobile number."
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      await onContinue();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE]">
        <Smartphone
          size={32}
          strokeWidth={1.8}
          className="text-[#00865D]"
        />
      </div>

      <h1 className="text-3xl font-bold tracking-tight text-[#081C2C] sm:text-[34px]">
        Welcome to MarketPe
      </h1>

      <p className="mt-3 text-sm leading-7 text-slate-500">
        Enter your mobile number to login or
        create your MarketPe account.
      </p>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-8"
      >
        <MobileNumberInput
          value={mobile}
          error={error}
          disabled={loading}
          onChange={(value) => {
            onMobileChange(value);
            setError("");
          }}
        />

        <button
          type="submit"
          disabled={loading}
          className="mt-6 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl bg-[#00BF83] px-5 text-sm font-bold text-[#062B36] transition-colors hover:bg-[#00D695] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle
                size={19}
                className="animate-spin motion-reduce:animate-none"
              />
              Please wait...
            </>
          ) : (
            <>
              Continue
              <ArrowRight size={19} />
            </>
          )}
        </button>
      </form>

      <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <div className="flex items-center gap-2">
          <Info size={17} className="text-amber-600" />

          <p className="text-xs font-bold text-amber-800">
            Frontend Demo Mode
          </p>
        </div>

        <div className="mt-3 space-y-2 text-xs leading-5 text-amber-800">
          <p>
            Existing user: {authConfig.demo.existingMobile}
          </p>

          <p>
            New user: {authConfig.demo.newMobile}
          </p>

          <p>
            No real authentication or SMS delivery
            is performed.
          </p>
        </div>
      </div>
    </div>
  );
}
