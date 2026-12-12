import { describe, expect, it, vi } from "vitest";
import { withRetry } from "./retry";

const noSleep = () => Promise.resolve();

describe("withRetry", () => {
  it("returns the first successful result without retrying", async () => {
    const fn = vi.fn().mockResolvedValue("ok");
    await expect(withRetry(fn, { sleep: noSleep })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("retries transient failures and reports each retry", async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error("a")).mockRejectedValueOnce(new Error("b")).mockResolvedValue("up");
    const onRetry = vi.fn();
    await expect(withRetry(fn, { sleep: noSleep, onRetry })).resolves.toBe("up");
    expect(fn).toHaveBeenCalledTimes(3);
    expect(onRetry.mock.calls.map((c) => c[0])).toEqual([1, 2]);
  });

  it("waits the configured back-off between attempts", async () => {
    const sleep = vi.fn().mockResolvedValue(undefined);
    const fn = vi.fn().mockRejectedValueOnce(new Error("x")).mockRejectedValueOnce(new Error("y")).mockResolvedValue(1);
    await withRetry(fn, { sleep, delays: [10, 20, 30] });
    expect(sleep.mock.calls.map((c) => c[0])).toEqual([10, 20]);
  });

  it("gives up after the last delay and rethrows", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("down"));
    await expect(withRetry(fn, { sleep: noSleep, delays: [1, 1] })).rejects.toThrow("down");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("does not retry errors that are not transient", async () => {
    const fn = vi.fn().mockRejectedValue(new Error("bad request"));
    await expect(withRetry(fn, { sleep: noSleep, shouldRetry: () => false })).rejects.toThrow("bad request");
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it("stops quietly once cancelled", async () => {
    let cancelled = false;
    const fn = vi.fn().mockImplementation(async () => { cancelled = true; throw new Error("x"); });
    await expect(withRetry(fn, { sleep: noSleep, isCancelled: () => cancelled })).rejects.toThrow("x");
    expect(fn).toHaveBeenCalledTimes(1);
  });
});
