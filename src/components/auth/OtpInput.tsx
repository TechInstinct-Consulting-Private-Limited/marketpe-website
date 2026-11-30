
"use client";

import { useId, useState } from "react";
import { sanitizeDigits } from "@/lib/auth-validation";

interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

export default function OtpInput({
  value,
  onChange,
  error,
  disabled = false,
}: OtpInputProps) {
  const id = useId();

  const [focused, setFocused] = useState(false);

  return (
    <div>
      <label
        htmlFor={id}
        className="mb-3 block text-sm font-semibold text-[#081C2C]"
      >
        Enter Verification Code
      </label>

      <div className="relative">
        <input
          id={id}
          type="text"
          name="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) =>
            onChange(sanitizeDigits(event.target.value, 6))
          }
          onPaste={(event) => {
            event.preventDefault();

            onChange(
              sanitizeDigits(
                event.clipboardData.getData("text"),
                6
              )
            );
          }}
          className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
        />

        <div
          aria-hidden="true"
          className="grid grid-cols-6 gap-2 sm:gap-3"
        >
          {Array.from({ length: 6 }).map((_, index) => {
            const digit = value[index];

            const active =
              focused &&
              index === Math.min(value.length, 5);

            return (
              <div
                key={index}
                className={`flex h-[52px] min-w-0 items-center justify-center rounded-xl border text-xl font-bold transition-all sm:h-[60px] ${
                  error
                    ? "border-red-400 bg-red-50 text-red-600"
                    : active
                    ? "border-[#00BF83] bg-emerald-50 text-[#00865D] ring-4 ring-emerald-50"
                    : digit
                    ? "border-emerald-200 bg-emerald-50/50 text-[#081C2C]"
                    : "border-slate-200 bg-slate-50 text-slate-300"
                }`}
              >
                {digit || "·"}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-3 text-xs text-red-600"
        >
          {error}
        </p>
      )}
    </div>
  );
}
