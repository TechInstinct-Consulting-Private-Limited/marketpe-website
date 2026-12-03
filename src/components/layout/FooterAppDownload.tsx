
import Link from "next/link";

import {
  ArrowUpRight,
  Smartphone,
} from "lucide-react";

import PlatformIcon from
  "@/components/common/PlatformIcon";

import {
  appDownloadConfig,
  type AppPlatform,
} from "@/config/app-download";

const platforms: AppPlatform[] = [
  "android",
  "ios",
];

export default function FooterAppDownload() {
  return (
    <section
      aria-labelledby="footer-app-download-title"
      className="relative isolate overflow-hidden rounded-2xl border border-emerald-400/15 bg-[#102C35] p-5 sm:p-6 lg:p-7"
    >
      {/* Background Glow */}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-[#00BF83]/10 blur-[90px]"
      />

      {/* Main Content */}

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

        {/* Download Information */}

        <div className="flex min-w-0 items-start gap-4 sm:items-center">

          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-emerald-400/20 bg-[#00BF83]/10 sm:h-14 sm:w-14">

            <Smartphone
              size={28}
              strokeWidth={1.8}
              className="text-[#00BF83]"
              aria-hidden="true"
            />

          </div>

          <div className="min-w-0">

            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7DE8C7]">
              MarketPe Mobile
            </p>

            <h3
              id="footer-app-download-title"
              className="text-xl font-bold tracking-tight text-white sm:text-2xl"
            >
              MarketPe in your pocket.
            </h3>

            <p className="mt-1.5 text-xs leading-6 text-slate-400 sm:text-sm">
              Predict. Compete. Explore.
              Anytime, anywhere.
            </p>

          </div>

        </div>

        {/* Platform Download Buttons */}

        <div className="grid w-full grid-cols-2 gap-3 lg:w-auto lg:shrink-0">

          {platforms.map((platform) => {
            const config =
              appDownloadConfig.platforms[platform];

            return (
              <Link
                key={platform}
                href={config.href}
                aria-label={`MarketPe installation guide for ${config.name}`}
                className="group flex min-h-[68px] min-w-0 items-center gap-2.5 rounded-xl border border-white/10 bg-[#080F19] px-3 py-3 transition-all duration-300 hover:border-[#00BF83]/50 hover:bg-[#0D2028] hover:shadow-[0_0_24px_rgba(0,191,131,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00BF83] motion-safe:hover:-translate-y-0.5 sm:gap-3 sm:px-4 lg:min-w-[190px]"
              >

                {/* Platform Icon */}

                <PlatformIcon
                  platform={platform}
                  size={28}
                  className={
                    platform === "android"
                      ? "shrink-0 text-[#00BF83]"
                      : "shrink-0 text-white"
                  }
                />

                {/* Button Text */}

                <div className="min-w-0 flex-1">

                  <span className="block text-[10px] leading-tight text-slate-400 sm:text-xs">
                    {config.buttonLabel}
                  </span>

                  <span className="mt-0.5 block text-base font-bold leading-tight text-white sm:text-lg">
                    {config.name}
                  </span>

                </div>

                {/* Arrow */}

                <ArrowUpRight
                  size={17}
                  aria-hidden="true"
                  className="hidden shrink-0 text-slate-500 transition-all group-hover:text-[#00BF83] motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5 sm:block"
                />

              </Link>
            );
          })}

        </div>

      </div>

    </section>
  );
}
