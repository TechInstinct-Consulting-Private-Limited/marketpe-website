
import type { Metadata } from "next";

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

          <Navbar />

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
