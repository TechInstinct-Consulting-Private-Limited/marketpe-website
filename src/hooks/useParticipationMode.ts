"use client";

import { useContext } from "react";

import {
  ParticipationModeContext,
} from "@/context/ParticipationModeContext";

export function useParticipationMode() {
  const context = useContext(
    ParticipationModeContext
  );

  if (!context) {
    throw new Error(
      "useParticipationMode must be used within ParticipationModeProvider."
    );
  }

  return context;
}