
import type { Metadata } from "next";

import PracticeWalletPage from "@/components/wallet/PracticeWalletPage";

export const metadata: Metadata = {
  title: "My Wallet",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WalletPage() {
  return <PracticeWalletPage />;
}
