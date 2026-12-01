
import type { Metadata } from "next";

import { UserRound } from "lucide-react";

import PagePlaceholder from
  "@/components/common/PagePlaceholder";

export const metadata: Metadata = {
  title: "My Profile",
  robots: {
    index: false,
    follow: false,
  },
};

export default function ProfilePage() {
  return (
    <PagePlaceholder
      title="My Profile"
      description="Manage your personal information and account preferences."
      icon={UserRound}
      phase="Phase 18 - User Profile"
    />
  );
}
