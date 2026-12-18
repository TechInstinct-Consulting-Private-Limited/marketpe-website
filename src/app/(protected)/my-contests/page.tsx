
import type { Metadata } from "next";

import PracticeMyContests from "@/components/contests/PracticeMyContests";

export const metadata: Metadata = {
  title: "My Contests",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MyContestsPage() {
  return <PracticeMyContests />;
}
