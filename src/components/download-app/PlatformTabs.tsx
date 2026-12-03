
"use client";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import type { KeyboardEvent } from "react";

import PlatformIcon from
  "@/components/common/PlatformIcon";

import {
  appDownloadConfig,
  type AppPlatform,
} from "@/config/app-download";

interface PlatformTabsProps {
  platform: AppPlatform;

  onChange: (platform: AppPlatform) => void;
}

const platforms: AppPlatform[] = [
  "android",
  "ios",
];

export default function PlatformTabs({
  platform,
  onChange,
}: PlatformTabsProps) {
  const reduceMotion = useReducedMotion();

  function handleKeyDown(
    event: KeyboardEvent<HTMLButtonElement>
  ) {
    let nextPlatform: AppPlatform;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowRight":
        nextPlatform =
          platform === "android"
            ? "ios"
            : "android";
        break;

      case "Home":
        nextPlatform = "android";
        break;

      case "End":
        nextPlatform = "ios";
        break;

      default:
        return;
    }

    event.preventDefault();

    onChange(nextPlatform);

    document
      .getElementById(
        `download-tab-${nextPlatform}`
      )
      ?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label="Choose your device"
      className="grid grid-cols-2 border-b-2 border-slate-200"
    >
      {platforms.map((item) => {
        const isActive = platform === item;

        return (
          <button
            key={item}
            id={`download-tab-${item}`}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`download-panel-${item}`}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(item)}
            onKeyDown={handleKeyDown}
            className={`relative flex min-h-[75px] cursor-pointer items-center justify-center gap-2 px-3 py-5 transition-colors focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-[#059669] sm:min-h-[100px] sm:gap-4 ${
              isActive
                ? "text-[#062B36]"
                : "text-slate-400 hover:text-slate-600"
            }`}
          >

            <PlatformIcon
              platform={item}
              size={38}
              className={`shrink-0 ${
                isActive && item === "android"
                  ? "text-[#059669]"
                  : ""
              }`}
            />

            <span className="text-xl font-bold tracking-tight sm:text-3xl">
              {appDownloadConfig.platforms[item].name}
            </span>

            {isActive && (
              <motion.span
                layoutId="download-platform-indicator"
                className="absolute -bottom-[2px] left-0 right-0 h-[3px] rounded-full bg-[#00BF83]"
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: 350,
                        damping: 32,
                      }
                }
              />
            )}

          </button>
        );
      })}
    </div>
  );
}
