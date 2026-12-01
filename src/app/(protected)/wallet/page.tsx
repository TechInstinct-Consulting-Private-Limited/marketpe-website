
import type { Metadata } from "next";

import { Wallet } from "lucide-react";

import PagePlaceholder from
  "@/components/common/PagePlaceholder";

export const metadata: Metadata = {
  title: "My Wallet",
  robots: {
    index: false,
    follow: false,
  },
};

export default function WalletPage() {
  return (
    <PagePlaceholder
      title="My Wallet"
      description="View your wallet information and transaction activity."
      icon={Wallet}
      phase="Phase 19 - Wallet Management"
    />
  );
}
