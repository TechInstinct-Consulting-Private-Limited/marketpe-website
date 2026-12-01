
"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthUser,
  AuthContextValue,
  DemoSession,
} from "@/types/auth";

import {
  saveDemoSession,
  getDemoSession,
  clearDemoSession,
} from "@/lib/auth-session";

import {
  authConfig,
} from "@/config/auth";

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  );

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  const [isLoading, setIsLoading] =
    useState(true);

  const [expiresAt, setExpiresAt] =
    useState<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const session: DemoSession | null =
        getDemoSession();

      setUser(session?.user ?? null);

      setExpiresAt(
        session?.expiresAt ?? null
      );

      setIsLoading(false);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const login = useCallback(
    (
      mobile: string,
      isExistingUser: boolean
    ) => {
      // Only dummy identities are persisted.
      const demoMobile = isExistingUser
        ? authConfig.demo.existingMobile
        : authConfig.demo.newMobile;

      if (!/^[6-9]\d{9}$/.test(mobile)) {
        throw new Error(
          "Invalid demo mobile number."
        );
      }

      const demoUser: AuthUser = {
        id: isExistingUser
          ? "demo-existing-user"
          : "demo-new-user",

        name: isExistingUser
          ? "Demo Existing User"
          : "Demo New User",

        mobile: demoMobile,

        kycStatus: "verified",

        isDemo: true,
      };

      saveDemoSession(demoUser);

      const session = getDemoSession();

      setUser(demoUser);

      setExpiresAt(
        session?.expiresAt ??
          Date.now() + 8 * 60 * 60 * 1000
      );

      setIsLoading(false);
    },
    []
  );

  const logout = useCallback(() => {
    clearDemoSession();

    setUser(null);
    setExpiresAt(null);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    if (!expiresAt) return;

    const checkExpiry = () => {
      if (Date.now() >= expiresAt) {
        logout();
      }
    };

    const timer = window.setInterval(
      checkExpiry,
      1000
    );

    window.addEventListener(
      "focus",
      checkExpiry
    );

    return () => {
      window.clearInterval(timer);

      window.removeEventListener(
        "focus",
        checkExpiry
      );
    };
  }, [expiresAt, logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
