"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { contestApi, type WebContest } from "@/lib/contest-api";

type StoredContest = {
  publicId: string;
  contest: WebContest;
};

export function useContestDetail(publicId: string) {
  const [storedContest, setStoredContest] = useState<StoredContest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storedContestRef = useRef<StoredContest | null>(null);
  const requestRef = useRef<{ publicId: string; controller: AbortController; sequence: number } | null>(null);
  const sequenceRef = useRef(0);

  const contest = storedContest?.publicId === publicId ? storedContest.contest : null;

  const load = useCallback(async () => {
    if (requestRef.current?.publicId === publicId) return;

    requestRef.current?.controller.abort();
    const controller = new AbortController();
    const sequence = ++sequenceRef.current;
    requestRef.current = { publicId, controller, sequence };
    setIsLoading(true);
    setError(null);

    try {
      const nextContest = await contestApi.get(publicId, controller.signal);

      if (!controller.signal.aborted && sequence === sequenceRef.current) {
        const next = { publicId, contest: nextContest };
        storedContestRef.current = next;
        setStoredContest(next);
        setIsStale(false);
      }
    } catch (caught) {
      if (!controller.signal.aborted && sequence === sequenceRef.current) {
        setIsStale(storedContestRef.current?.publicId === publicId);
        setError(caught instanceof Error ? caught.message : "Contest details are currently unavailable.");
      }
    } finally {
      if (requestRef.current?.sequence === sequence) {
        requestRef.current = null;
        setIsLoading(false);
      }
    }
  }, [publicId]);

  useEffect(() => {
    void Promise.resolve().then(load);
    const poller = window.setInterval(() => void load(), 30000);

    return () => {
      window.clearInterval(poller);
      if (requestRef.current?.publicId === publicId) {
        requestRef.current.controller.abort();
      }
    };
  }, [load, publicId]);

  return { contest, isLoading, isStale, error, refresh: load };
}
