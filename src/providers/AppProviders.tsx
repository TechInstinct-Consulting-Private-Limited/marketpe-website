"use client";

import type { ReactNode } from "react";

import {
  AuthProvider,
} from "@/context/AuthContext";

import {
  ParticipationModeProvider,
} from "@/context/ParticipationModeContext";

import {
  ProfileProvider,
} from "@/context/ProfileContext";

interface AppProvidersProps {
  children: ReactNode;
}

export default function AppProviders({
  children,
}: AppProvidersProps) {
  return (
    <AuthProvider>
      <ParticipationModeProvider>
        <ProfileProvider>
          {children}
        </ProfileProvider>
      </ParticipationModeProvider>
    </AuthProvider>
  );
}