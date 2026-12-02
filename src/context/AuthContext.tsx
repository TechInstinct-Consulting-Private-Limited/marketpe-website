
"use client";

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthUser,
  AuthContextValue,
} from "@/types/auth";

import {
  clearLegacyDemoSession,
  restoreAuthSession,
  getAuthenticatedUser,
  destroyAuthSession,
} from "@/lib/auth-session";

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

  const [sessionError, setSessionError] =
    useState<string | null>(null);

  const operationVersion = useRef(0);
  const loggingOut = useRef(false);
  const restoring = useRef(false);
  const loggingIn = useRef(false);

  const restoreSession = useCallback(async () => {
    if (
      loggingOut.current ||
      loggingIn.current ||
      restoring.current
    ) {
      return;
    }

    restoring.current = true;

    const version = ++operationVersion.current;

    setSessionError(null);

    try {
      const currentUser =
        await restoreAuthSession();

      if (version !== operationVersion.current) {
        return;
      }

      setUser(currentUser);
    } catch {
      if (version !== operationVersion.current) {
        return;
      }

      setUser(null);

      setSessionError(
        "Unable to restore your session. Please try again."
      );
    } finally {
      restoring.current = false;

      if (version === operationVersion.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    clearLegacyDemoSession();

    const timer = window.setTimeout(() => {
      void restoreSession();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [restoreSession]);

  const login = useCallback(async () => {
    if (loggingOut.current || loggingIn.current) {
      throw new Error(
        "An authentication request is already in progress."
      );
    }

    loggingIn.current = true;

    const version = ++operationVersion.current;

    setSessionError(null);

    try {
      // Authentication must already have succeeded
      // through MPIN setup or MPIN unlock.

      const authenticatedUser =
        await getAuthenticatedUser();

      if (version !== operationVersion.current) {
        return;
      }

      setUser(authenticatedUser);
    } catch (error) {
      if (version === operationVersion.current) {
        setUser(null);

        setSessionError(
          "Unable to confirm your authenticated session."
        );
      }

      throw error;
    } finally {
      loggingIn.current = false;

      if (version === operationVersion.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const logout = useCallback(async () => {
if (loggingOut.current || loggingIn.current) {
  throw new Error(
    "An authentication request is already in progress."
  );
}
    loggingOut.current = true;

    const version = ++operationVersion.current;

    setSessionError(null);

    try {
      await destroyAuthSession();

      if (version !== operationVersion.current) {
        return;
      }

      setUser(null);
    } catch (error) {
      if (version === operationVersion.current) {
        setSessionError(
          "Unable to logout securely. Please try again."
        );
      }

      throw error;
    } finally {
      loggingOut.current = false;

      if (version === operationVersion.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const isAuthenticated = Boolean(user);

  useEffect(() => {
    if (!isAuthenticated) return;

    const checkSession = () => {
      if (
        document.visibilityState === "visible" &&
        !loggingOut.current &&
        !loggingIn.current
      ) {
        void restoreSession();
      }
    };

    const timer = window.setInterval(
      checkSession,
      60 * 1000
    );

    window.addEventListener(
      "focus",
      checkSession
    );

    document.addEventListener(
      "visibilitychange",
      checkSession
    );

    return () => {
      window.clearInterval(timer);

      window.removeEventListener(
        "focus",
        checkSession
      );

      document.removeEventListener(
        "visibilitychange",
        checkSession
      );
    };
  }, [isAuthenticated, restoreSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      sessionError,
      login,
      logout,
      restoreSession,
    }),
    [
      user,
      isAuthenticated,
      isLoading,
      sessionError,
      login,
      logout,
      restoreSession,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
