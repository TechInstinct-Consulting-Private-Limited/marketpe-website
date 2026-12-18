
import { Suspense, type ReactNode } from "react";

import {
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import AuthGuard from
  "@/components/auth/AuthGuard";

import ProtectedLayout from
  "@/components/layout/ProtectedLayout";

interface ProtectedGroupLayoutProps {
  children: ReactNode;
}

function ProtectedLayoutFallback() {
  return (
    <main className="flex min-h-[65vh] items-center justify-center bg-[#F5F7FA] px-4">
      <div
        role="status"
        className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E0F8EE]">
          <ShieldCheck
            size={32}
            className="text-[#00865D]"
          />
        </div>

        <h2 className="mt-5 text-lg font-bold text-[#081C2C]">
          Checking Session
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Please wait while we verify your session.
        </p>

        <LoaderCircle
          size={24}
          className="mx-auto mt-5 animate-spin text-[#00865D] motion-reduce:animate-none"
        />
      </div>
    </main>
  );
}

export default function ProtectedGroupLayout({
  children,
}: ProtectedGroupLayoutProps) {
  return (
    <Suspense fallback={<ProtectedLayoutFallback />}>
      <AuthGuard>
        <ProtectedLayout>
          {children}
        </ProtectedLayout>
      </AuthGuard>
    </Suspense>
  );
}
