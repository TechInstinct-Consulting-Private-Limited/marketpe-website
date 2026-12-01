
import type { ReactNode } from "react";

import AuthGuard from
  "@/components/auth/AuthGuard";

import ProtectedLayout from
  "@/components/layout/ProtectedLayout";

interface ProtectedGroupLayoutProps {
  children: ReactNode;
}

export default function ProtectedGroupLayout({
  children,
}: ProtectedGroupLayoutProps) {
  return (
    <AuthGuard>

      <ProtectedLayout>
        {children}
      </ProtectedLayout>

    </AuthGuard>
  );
}
