
"use client";

import {
  useEffect,
  type ReactNode,
} from "react";

import {
  usePathname,
  useRouter,
} from "next/navigation";

import {
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/hooks/useAuth";

import {
  createLoginRedirect,
} from "@/lib/auth-redirect";

interface AuthGuardProps {
  children: ReactNode;
}

export default function AuthGuard({
  children,
}: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const {
    isAuthenticated,
    isLoading,
  } = useAuth();

  useEffect(() => {
    if (isLoading || isAuthenticated) {
      return;
    }

    const destination =
      pathname +
      window.location.search +
      window.location.hash;

    router.replace(
      createLoginRedirect(destination)
    );
  }, [
    isLoading,
    isAuthenticated,
    pathname,
    router,
  ]);

  if (isLoading || !isAuthenticated) {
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
            {isLoading
              ? "Checking Session"
              : "Login Required"}
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {isLoading
              ? "Please wait while we check your demo session."
              : "Redirecting you to the login page."}
          </p>

          <LoaderCircle
            size={24}
            className="mx-auto mt-5 animate-spin text-[#00865D] motion-reduce:animate-none"
          />

        </div>

      </main>
    );
  }

  return <>{children}</>;
}
