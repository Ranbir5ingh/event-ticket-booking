import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { ApiError } from "./api";
import { useLoader } from "./useLoader";

describe("useLoader", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("goes loading -> ready, so an empty list is only 'empty' once the API answered", async () => {
    const fetcher = vi.fn().mockResolvedValue([]);
    const { result } = renderHook(() => useLoader(fetcher));
    expect(result.current.status).toBe("loading");
    expect(result.current.data).toBeNull();
    await act(async () => { await Promise.resolve(); });
    expect(result.current.status).toBe("ready");
    expect(result.current.data).toEqual([]);
  });

  it("reports 'waking' while retrying a sleeping server, then recovers", async () => {
    const fetcher = vi.fn()
      .mockRejectedValueOnce(new ApiError(503, "UNAVAILABLE", "waking"))
      .mockResolvedValue(["event"]);
    const { result } = renderHook(() => useLoader(fetcher));
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(result.current.status).toBe("waking");
    await act(async () => { await vi.advanceTimersByTimeAsync(1100); });
    expect(result.current.status).toBe("ready");
    expect(result.current.data).toEqual(["event"]);
  });

  it("fails fast on non-transient errors", async () => {
    const fetcher = vi.fn().mockRejectedValue(new ApiError(403, "FORBIDDEN", "nope"));
    const { result } = renderHook(() => useLoader(fetcher));
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(result.current.status).toBe("error");
    expect(result.current.error).toBe("nope");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("reload() refetches and a silent reload keeps data on screen", async () => {
    const fetcher = vi.fn().mockResolvedValueOnce(["a"]).mockResolvedValueOnce(["a", "b"]);
    const { result } = renderHook(() => useLoader(fetcher));
    await act(async () => { await Promise.resolve(); });
    act(() => result.current.reload({ silent: true }));
    expect(result.current.status).toBe("ready");
    expect(result.current.data).toEqual(["a"]);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });
    expect(result.current.data).toEqual(["a", "b"]);
  });
});
