"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { contestApi, type ContestPage, type ContestStatus } from "@/lib/contest-api";

type Options = { status: ContestStatus; search: string; page: number; pageSize?: number; enabled?: boolean };
type StoredPage = { key: string; data: ContestPage };

export function useContests({ status, search, page, pageSize = 20, enabled = true }: Options) {
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [storedPage, setStoredPage] = useState<StoredPage | null>(null);
  const [isLoading, setIsLoading] = useState(enabled);
  const [isStale, setIsStale] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const storedPageRef = useRef<StoredPage | null>(null);
  const requestRef = useRef<{ key: string; controller: AbortController; sequence: number } | null>(null);
  const sequenceRef = useRef(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedSearch(search.trim()), 350);
    return () => window.clearTimeout(timer);
  }, [search]);

  const key = useMemo(() => JSON.stringify({ status, search: debouncedSearch, page, pageSize }), [status, debouncedSearch, page, pageSize]);
  const data = storedPage?.key === key ? storedPage.data : null;

  const load = useCallback(async () => {
    if (!enabled || requestRef.current?.key === key) return;
    requestRef.current?.controller.abort();
    const controller = new AbortController();
    const sequence = ++sequenceRef.current;
    requestRef.current = { key, controller, sequence };
    setIsLoading(true);
    setError(null);

    try {
      const next = await contestApi.list({ status, q: debouncedSearch, page, pageSize, signal: controller.signal });
      if (!controller.signal.aborted && sequence === sequenceRef.current) {
        const nextPage = { key, data: next };
        storedPageRef.current = nextPage;
        setStoredPage(nextPage);
        setIsStale(false);
      }
    } catch (caught) {
      if (!controller.signal.aborted && sequence === sequenceRef.current) {
        setIsStale(storedPageRef.current?.key === key);
        setError(caught instanceof Error ? caught.message : "Unable to load contests.");
      }
    } finally {
      if (requestRef.current?.sequence === sequence) {
        requestRef.current = null;
        setIsLoading(false);
      }
    }
  }, [debouncedSearch, enabled, key, page, pageSize, status]);

  useEffect(() => {
    void Promise.resolve().then(load);
    const poller = window.setInterval(() => void load(), 30000);
    return () => {
      window.clearInterval(poller);
      if (requestRef.current?.key === key) requestRef.current.controller.abort();
    };
  }, [key, load]);

  return { data, isLoading, isStale, error, refresh: load, effectiveSearch: debouncedSearch };
}
