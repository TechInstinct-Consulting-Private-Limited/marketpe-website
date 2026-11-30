import type { Metadata } from "next";

import AuthLayout from "@/components/auth/AuthLayout";

export const metadata: Metadata = {
  title: "Login or Register",
  description:
    "Continue to MarketPe using your mobile number.",
};

export default function LoginPage() {
  return <AuthLayout />;
}