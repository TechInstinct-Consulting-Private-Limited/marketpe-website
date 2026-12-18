
import type { Metadata } from "next";
import { Suspense } from "react";

import {
  Geist,
  Geist_Mono,
} from "next/font/google";

import "./globals.css";

import Preloader from
  "@/components/common/Preloader";

import Navbar from
  "@/components/layout/Navbar";

import Footer from
  "@/components/layout/Footer";

import SupportWidget from
  "@/components/common/SupportWidget";

import AppProviders from
  "@/providers/AppProviders";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default:
      "MarketPe - Market Prediction Platform",
    template: "%s | MarketPe",
  },

  description:
    "Explore market movements, make predictions and compete on the leaderboard.",

  applicationName: "MarketPe",
};

function NavbarFallback() {
  return (
    <header
      aria-busy="true"
      aria-label="Loading navigation"
      className="sticky top-0 z-50 h-[72px] w-full border-b border-slate-200 bg-white shadow-sm"
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between px-3 sm:px-6 lg:px-8">
        <div className="h-9 w-36 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none" />

        <div className="flex items-center gap-3">
          <div className="hidden h-10 w-24 animate-pulse rounded-lg bg-slate-100 motion-reduce:animate-none sm:block" />
          <div className="h-10 w-10 animate-pulse rounded-full bg-slate-100 motion-reduce:animate-none" />
        </div>
      </div>
    </header>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} flex min-h-screen flex-col antialiased`}
      >
        <AppProviders>

          <Preloader />

          <Suspense fallback={<NavbarFallback />}>
            <Navbar />
          </Suspense>

          <div className="flex-1">
            {children}
          </div>

          <Footer />

          <SupportWidget />

        </AppProviders>
      </body>
    </html>
  );
}
