
import type { Metadata } from "next";

import { Suspense } from "react";

import DownloadAppPage from
  "@/components/download-app/DownloadAppPage";

export const metadata: Metadata = {
  title: "Download App",

  description:
    "Get MarketPe on Android and iOS. Explore markets, participate in prediction contests and track your performance.",

  openGraph: {
    title: "Download the MarketPe App",
    description:
      "Predict. Compete. Explore. Your market experience, wherever you go.",
    type: "website",
  },
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <main
          aria-busy="true"
          className="min-h-[600px] bg-[#00BF83]"
        />
      }
    >
      <DownloadAppPage />
    </Suspense>
  );
}
