
"use client";

import {
  useRouter,
  usePathname,
  useSearchParams,
} from "next/navigation";

import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "motion/react";

import DownloadHero from
  "@/components/download-app/DownloadHero";

import PlatformTabs from
  "@/components/download-app/PlatformTabs";

import AndroidDownload from
  "@/components/download-app/AndroidDownload";

import IOSInstallGuide from
  "@/components/download-app/IOSInstallGuide";

import DownloadHighlights from
  "@/components/download-app/DownloadHighlights";

import DownloadQRCode from
  "@/components/download-app/DownloadQRCode";

import DownloadFAQ from
  "@/components/download-app/DownloadFAQ";

import {
  isAppPlatform,
  type AppPlatform,
} from "@/config/app-download";

export default function DownloadAppPage() {
  const router = useRouter();

  const pathname = usePathname();

  const searchParams = useSearchParams();

  const reduceMotion = useReducedMotion();

  const requestedPlatform =
    searchParams.get("platform");

  const platform: AppPlatform =
    isAppPlatform(requestedPlatform)
      ? requestedPlatform
      : "android";

  function handlePlatformChange(
    nextPlatform: AppPlatform
  ) {
    if (nextPlatform === platform) {
      return;
    }

    const params = new URLSearchParams(
      searchParams.toString()
    );

    params.set("platform", nextPlatform);

    router.replace(
      `${pathname}?${params.toString()}`,
      {
        scroll: false,
      }
    );
  }

  return (
    <main className="relative isolate w-full overflow-hidden bg-linear-to-br from-[#00BF83] via-[#24D9A0] to-[#00AD78]">

      {/* Premium Emerald Hero */}

      <DownloadHero />

      {/* Main Content Container */}

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-3 pb-14 sm:px-6 sm:pb-20 lg:px-8">

        {/* Floating Installation Card */}

        <section
          aria-label="MarketPe installation guide"
          className="-mt-12 overflow-hidden rounded-[24px] border border-white/70 bg-white shadow-[0_25px_80px_rgba(6,43,54,0.14)] sm:-mt-16 sm:rounded-[32px] lg:-mt-20"
        >

          {/* Platform Navigation */}

          <div className="px-5 pt-2 sm:px-10 sm:pt-4 lg:px-14">

            <PlatformTabs
              platform={platform}
              onChange={handlePlatformChange}
            />

          </div>

          {/* Dynamic Installation Content */}

          <div className="p-5 sm:p-10 lg:p-14">

            <AnimatePresence
              mode="wait"
              initial={false}
            >

              <motion.div
                key={platform}
                id={`download-panel-${platform}`}
                role="tabpanel"
                aria-labelledby={`download-tab-${platform}`}
                tabIndex={0}
                initial={
                  reduceMotion
                    ? false
                    : {
                        opacity: 0,
                        y: 12,
                      }
                }
                animate={{
                  opacity: 1,
                  y: 0,
                }}
                exit={
                  reduceMotion
                    ? { opacity: 1 }
                    : {
                        opacity: 0,
                        y: -8,
                      }
                }
                transition={{
                  duration: reduceMotion
                    ? 0
                    : 0.22,
                  ease: "easeOut",
                }}
                className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#059669]"
              >

                {platform === "android" ? (
                  <AndroidDownload />
                ) : (
                  <IOSInstallGuide />
                )}

              </motion.div>

            </AnimatePresence>

          </div>

        </section>

        {/* QR Code and Share Link */}

        <div className="mt-6 sm:mt-8">

          <DownloadQRCode
            key={`qr-${platform}`}
            platform={platform}
          />

        </div>

        {/* MarketPe Highlights */}

        <div className="mt-8 sm:mt-10 lg:mt-12">

          <DownloadHighlights />

        </div>

        {/* Installation FAQ */}

        <div className="mt-8 sm:mt-10 lg:mt-12">

          <DownloadFAQ
            key={`faq-${platform}`}
            platform={platform}
          />

        </div>

      </div>

    </main>
  );
}
