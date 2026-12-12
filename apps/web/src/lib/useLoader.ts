"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { isTransient } from "./api";
import { withRetry } from "./retry";

export type LoadStatus = "loading" | "waking" | "ready" | "error";
export type LoadState<T> = { status: LoadStatus; data: T | null; error: string | null };

/**
 * Loads data with patient retry so a sleeping free-tier API is not mistaken for "no data".
 *  - loading : first attempt in flight (show skeletons)
 *  - waking  : first attempt failed transiently, still retrying (skeletons + "waking up" note)
 *  - ready   : the API answered — only now can an empty list be called empty
 *  - error   : gave up, or a non-retryable error (show retry)
 * `fetcher` must be stable (useCallback); change it to refetch.
 */
export function useLoader<T>(fetcher: () => Promise<T>, enabled = true) {
  const [state, setState] = useState<LoadState<T>>({ status: "loading", data: null, error: null });
  const [nonce, setNonce] = useState(0);
  const silent = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    if (!silent.current) setState({ status: "loading", data: null, error: null });
    silent.current = false;

    withRetry(fetcher, {
      shouldRetry: isTransient,
      isCancelled: () => cancelled,
      onRetry: () => { if (!cancelled) setState((s) => (s.status === "loading" ? { ...s, status: "waking" } : s)); },
    })
      .then((data) => { if (!cancelled) setState({ status: "ready", data, error: null }); })
      .catch((e: unknown) => {
        if (cancelled) return;
        setState((s) => ({ status: "error", data: s.data, error: e instanceof Error ? e.message : "Something went wrong" }));
      });
    return () => { cancelled = true; };
  }, [fetcher, enabled, nonce]);

  /** `silent` keeps the current data on screen while refreshing (e.g. after booking). */
  const reload = useCallback((opts?: { silent?: boolean }) => {
    silent.current = !!opts?.silent;
    setNonce((n) => n + 1);
  }, []);

  return { ...state, reload };
}
