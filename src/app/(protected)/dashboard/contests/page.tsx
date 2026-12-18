import type { Metadata } from "next";

import DashboardContestDiscovery from "@/components/contests/DashboardContestDiscovery";

export const metadata: Metadata = {
  title: "Prediction Contests",
};

// This interactive discovery page is intentionally validated outside Next's
// instant-navigation contract: it restores an authenticated session and loads
// protected contest data after navigation.
export const instant = false;

export default function DashboardContestsPage() {
  return (
    <DashboardContestDiscovery />
  );
}
