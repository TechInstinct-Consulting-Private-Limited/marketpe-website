
"use client";

import {
  useEffect,
  type ReactNode,
} from "react";

import { useRouter } from "next/navigation";

import { LoaderCircle } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import {
  getSafeRedirect,
} from "@/lib/auth-redirect";

interface GuestGuardProps {
  children: ReactNode;
}

export default function GuestGuard({
  children,
}: GuestGuardProps) {
  const router = useRouter();

  const {
    isAuthenticated,
    isLoading,
  } = useAuth();

  useEffect(() => {
    if (isLoading || !isAuthenticated) {
      return;
    }

    const params = new URLSearchParams(
      window.location.search
    );

    router.replace(
      getSafeRedirect(
        params.get("redirect")
      )
    );
  }, [
    isLoading,
    isAuthenticated,
    router,
  ]);

  if (isLoading || isAuthenticated) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F5F7FA]">

        <div
          role="status"
          className="flex flex-col items-center gap-3"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-[#00865D] motion-reduce:animate-none"
          />

          <p className="text-sm text-slate-500">
            {isLoading
              ? "Checking session..."
              : "Redirecting to your account..."}
          </p>
        </div>

      </main>
    );
  }

  return <>{children}</>;
}
