/** ~66s of patient retrying: enough for a free-tier API to wake from sleep. */
export const WAKE_DELAYS_MS = [1000, 2000, 3000, 4000, 5000, 6000, 8000, 10000, 12000, 15000];

export type RetryOptions = {
  delays?: number[];
  shouldRetry?: (error: unknown) => boolean;
  /** Called before each wait, with the 1-based number of the failed attempt. */
  onRetry?: (attempt: number, error: unknown) => void;
  isCancelled?: () => boolean;
  sleep?: (ms: number) => Promise<void>;
};

const realSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Runs `fn`, retrying with the given back-off while `shouldRetry` says the failure is transient. */
export async function withRetry<T>(fn: () => Promise<T>, opts: RetryOptions = {}): Promise<T> {
  const { delays = WAKE_DELAYS_MS, shouldRetry = () => true, onRetry, isCancelled, sleep = realSleep } = opts;
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (isCancelled?.() || attempt >= delays.length || !shouldRetry(error)) throw error;
      onRetry?.(attempt + 1, error);
      await sleep(delays[attempt]);
      if (isCancelled?.()) throw error;
    }
  }
}
