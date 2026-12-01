
import type { Metadata } from "next";

import { Trophy } from "lucide-react";

import PagePlaceholder from
  "@/components/common/PagePlaceholder";

export const metadata: Metadata = {
  title: "My Contests",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MyContestsPage() {
  return (
    <PagePlaceholder
      title="My Contests"
      description="Track your upcoming, active and completed contests."
      icon={Trophy}
      phase="Phase 17 - My Contests"
    />
  );
}
