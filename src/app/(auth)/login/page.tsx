
import type { Metadata } from "next";

import AuthLayout from
  "@/components/auth/AuthLayout";

import GuestGuard from
  "@/components/auth/GuestGuard";

export const metadata: Metadata = {
  title: "Login or Register",

  description:
    "Continue to MarketPe using your mobile number.",
};

export default function LoginPage() {
  return (
    <GuestGuard>
      <AuthLayout />
    </GuestGuard>
  );
}
