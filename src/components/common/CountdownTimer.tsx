
"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface CountdownTimerProps {
  endTime: number | null;
}

export default function CountdownTimer({
  endTime,
}: CountdownTimerProps) {
  const [remaining, setRemaining] =
    useState<number | null>(null);

  useEffect(() => {
    if (endTime === null) return;

    const updateCountdown = () => {
      const difference = Math.max(
        0,
        Math.ceil((endTime - Date.now()) / 1000)
      );

      setRemaining(difference);
    };

    const interval = window.setInterval(
      updateCountdown,
      1000
    );

    return () => window.clearInterval(interval);
  }, [endTime]);

  const hours = Math.floor((remaining ?? 0) / 3600);

  const minutes = Math.floor(
    ((remaining ?? 0) % 3600) / 60
  );

  const seconds = (remaining ?? 0) % 60;

  const formatTime = (value: number) =>
    String(value).padStart(2, "0");

  const closed = remaining === 0;

  return (
    <div
      className={`inline-flex items-center gap-2 text-xs font-semibold ${
        closed
          ? "text-red-600"
          : "text-amber-600"
      }`}
    >
      <Clock size={15} aria-hidden="true" />

      {remaining === null ? (
        <span>--:--:--</span>
      ) : closed ? (
        <span>Contest Closed</span>
      ) : (
        <>
          <span>Starts in</span>

          <span className="font-bold tabular-nums">
            {formatTime(hours)}:
            {formatTime(minutes)}:
            {formatTime(seconds)}
          </span>
        </>
      )}
    </div>
  );
}
