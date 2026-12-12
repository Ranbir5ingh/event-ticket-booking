/**
 * Runs async tasks strictly one at a time, in submission order.
 *
 * SQLite allows a single writer, so parallel interactive Prisma transactions queue up inside
 * the engine and eventually time out (P1008). Serialising write transactions in-process turns
 * that contention into an orderly queue. The guarded conditional UPDATE inside each
 * transaction still protects correctness on multi-instance databases such as Postgres.
 */
export class SerialQueue {
  private tail: Promise<unknown> = Promise.resolve();

  run<T>(task: () => Promise<T>): Promise<T> {
    const result = this.tail.then(task, task);
    // Keep the chain alive after a rejection; the caller still receives the rejection.
    this.tail = result.catch(() => undefined);
    return result;
  }
}
