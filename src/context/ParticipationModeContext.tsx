"use client";

import {
  createContext,
  useCallback,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  DEFAULT_PARTICIPATION_MODE,
  isParticipationModeEnabled,
  PARTICIPATION_MODES,
  PARTICIPATION_STORAGE_KEY,
} from "@/config/participation";

import type {
  ParticipationMode,
  ParticipationModeConfig,
} from "@/types/participation";

interface ParticipationModeContextValue {
  mode: ParticipationMode;
  config: ParticipationModeConfig;
  isPracticeMode: boolean;
  isRealMode: boolean;
  setMode: (mode: ParticipationMode) => void;
}

interface ParticipationModeProviderProps {
  children: ReactNode;
}

const MODE_CHANGE_EVENT = "marketpe:mode-change";

let fallbackMode: ParticipationMode =
  DEFAULT_PARTICIPATION_MODE;

export const ParticipationModeContext =
  createContext<ParticipationModeContextValue | null>(
    null
  );

function getSnapshot(): ParticipationMode {
  try {
    const storedMode = window.localStorage.getItem(
      PARTICIPATION_STORAGE_KEY
    );

    if (
      (storedMode === "practice" ||
        storedMode === "real") &&
      isParticipationModeEnabled(storedMode)
    ) {
      return storedMode;
    }

    return DEFAULT_PARTICIPATION_MODE;
  } catch {
    return fallbackMode;
  }
}

function getServerSnapshot(): ParticipationMode {
  return DEFAULT_PARTICIPATION_MODE;
}

function subscribe(callback: () => void) {
  function handleStorage(event: StorageEvent) {
    if (
      event.key === PARTICIPATION_STORAGE_KEY ||
      event.key === null
    ) {
      callback();
    }
  }

  window.addEventListener(
    "storage",
    handleStorage
  );

  window.addEventListener(
    MODE_CHANGE_EVENT,
    callback
  );

  return () => {
    window.removeEventListener(
      "storage",
      handleStorage
    );

    window.removeEventListener(
      MODE_CHANGE_EVENT,
      callback
    );
  };
}

export function ParticipationModeProvider({
  children,
}: ParticipationModeProviderProps) {
  const mode = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const setMode = useCallback(
    (nextMode: ParticipationMode) => {
      if (!isParticipationModeEnabled(nextMode)) {
        return;
      }

      fallbackMode = nextMode;

      try {
        window.localStorage.setItem(
          PARTICIPATION_STORAGE_KEY,
          nextMode
        );
      } catch {
        // Continue with the in-memory preference.
      }

      window.dispatchEvent(
        new Event(MODE_CHANGE_EVENT)
      );
    },
    []
  );

  const value = useMemo<
    ParticipationModeContextValue
  >(
    () => ({
      mode,
      config: PARTICIPATION_MODES[mode],
      isPracticeMode: mode === "practice",
      isRealMode: mode === "real",
      setMode,
    }),
    [mode, setMode]
  );

  return (
    <ParticipationModeContext.Provider
      value={value}
    >
      {children}
    </ParticipationModeContext.Provider>
  );
}
