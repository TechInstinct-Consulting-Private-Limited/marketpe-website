"use client";

import type { ReactNode } from "react";

import {
  AuthProvider,
} from "@/context/AuthContext";

import {
  ParticipationModeProvider,
} from "@/context/ParticipationModeContext";

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <AuthProvider>
      <ParticipationModeProvider>
        {children}
      </ParticipationModeProvider>
    </AuthProvider>
  );
}