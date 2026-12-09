"use client";

import {
    createContext,
    useContext,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";

import { AuthContext } from "@/context/AuthContext";

import { profileApi } from "@/lib/profile-api";

import type { UserProfile } from "@/types/profile";

type ProfileContextValue = {
    profile: UserProfile | null;
    displayName: string;
    avatarInitials: string;
    isLoading: boolean;
    error: string | null;
    refreshProfile: () => Promise<void>;
};

type ProfileState = {
    userId: string;
    profile: UserProfile | null;
    isLoading: boolean;
    error: string | null;
};

export const ProfileContext =
    createContext<ProfileContextValue | undefined>(
        undefined
    );

export function ProfileProvider({
    children,
}: {
    children: ReactNode;
}) {
    const auth = useContext(AuthContext);

    if (!auth) {
        throw new Error(
            "ProfileProvider must be inside AuthProvider."
        );
    }

    const userId = auth.user?.id ?? null;

    const [state, setState] =
        useState<ProfileState | null>(null);

    const requestVersion = useRef(0);

    const pendingRequest = useRef<{
        userId: string;
        promise: Promise<void>;
    } | null>(null);

    const refreshProfile = useCallback(
        async (): Promise<void> => {
            if (!userId) return;

            if (
                pendingRequest.current?.userId === userId
            ) {
                return pendingRequest.current.promise;
            }

            const version = ++requestVersion.current;

            setState((previous) => ({
                userId,

                profile:
                    previous?.userId === userId
                        ? previous.profile
                        : null,

                isLoading: true,
                error: null,
            }));

            const request = (async () => {
                try {
                    const result =
                        await profileApi.getMe(userId);

                    if (
                        version !== requestVersion.current
                    ) {
                        return;
                    }

                    setState({
                        userId,
                        profile: result,
                        isLoading: false,
                        error: null,
                    });
                } catch {
                    if (
                        version !== requestVersion.current
                    ) {
                        return;
                    }

                    setState((previous) => ({
                        userId,

                        profile:
                            previous?.userId === userId
                                ? previous.profile
                                : null,

                        isLoading: false,

                        error:
                            "Unable to load your profile. Please try again.",
                    }));
                } finally {
                    if (
                        version === requestVersion.current
                    ) {
                        pendingRequest.current = null;
                    }
                }
            })();

            pendingRequest.current = {
                userId,
                promise: request,
            };

            return request;
        },
        [userId]
    );

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (!userId) {
                setState(null);
                return;
            }

            void refreshProfile();
        }, 0);

        return () => {
            window.clearTimeout(timer);

            requestVersion.current += 1;

            pendingRequest.current = null;
        };
    }, [userId, refreshProfile]);

    // Refresh when the user returns to the website.
    useEffect(() => {
        if (!userId) return;

        const handleFocus = () => {
            if (
                document.visibilityState === "visible"
            ) {
                void refreshProfile();
            }
        };

        window.addEventListener(
            "focus",
            handleFocus
        );

        document.addEventListener(
            "visibilitychange",
            handleFocus
        );

        return () => {
            window.removeEventListener(
                "focus",
                handleFocus
            );

            document.removeEventListener(
                "visibilitychange",
                handleFocus
            );
        };
    }, [userId, refreshProfile]);

    // Never expose another account's profile.
    const currentState =
        userId && state?.userId === userId
            ? state
            : null;

    const profile =
        currentState?.profile ?? null;

    const displayName =
        profile?.user.displayName ??
        "MarketPe User";

    const avatarInitials =
        profile?.user.avatarInitials ??
        "MP";

    const isLoading =
        auth.isLoading ||
        Boolean(
            userId &&
            (!currentState || currentState.isLoading)
        );

    const error =
        currentState?.error ?? null;

    const value = useMemo<ProfileContextValue>(
        () => ({
            profile,
            displayName,
            avatarInitials,
            isLoading,
            error,
            refreshProfile,
        }),
        [
            profile,
            displayName,
            avatarInitials,
            isLoading,
            error,
            refreshProfile,
        ]
    );

    return (
        <ProfileContext.Provider value={value}>
            {children}
        </ProfileContext.Provider>
    );
}