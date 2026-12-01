
"use client";

import type { ReactNode } from "react";

import {
  AuthProvider,
} from "@/context/AuthContext";

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <AuthProvider>
      {children}
    </AuthProvider>
  );
}
