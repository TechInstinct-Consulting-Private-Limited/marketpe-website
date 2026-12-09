
"use client";

import {
    useEffect,
    type ReactNode,
} from "react";

import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { useAuth } from "@/hooks/useAuth";
import { getSafeRedirect } from "@/lib/auth-redirect";
import { routes } from "@/config/routes";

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

        const destination = getSafeRedirect(
            params.get("redirect")
        );

        const pathname = destination.split(/[?#]/)[0];

        // Preserve DigiLocker callback after re-authentication.
        if (pathname === routes.digilockerCallback) {
            router.replace(destination);
            return;
        }

        // Prevent nested onboarding redirects.
        if (pathname === routes.onboarding) {
            router.replace(destination);
            return;
        }

        // Check authoritative onboarding status
        // before opening the requested account page.
        router.replace(
            `${routes.onboarding}?redirect=${encodeURIComponent(
                destination
            )}`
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
                            : "Preparing your account..."}
                    </p>
                </div>

            </main>
        );
    }

    return <>{children}</>;
}
