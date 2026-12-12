import { SerialQueue } from "./serial-queue";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

describe("SerialQueue", () => {
  it("runs tasks one at a time, in submission order", async () => {
    const queue = new SerialQueue();
    const log: string[] = [];
    const task = (name: string, ms: number) => queue.run(async () => {
      log.push(`start ${name}`);
      await sleep(ms);
      log.push(`end ${name}`);
      return name;
    });
    const results = await Promise.all([task("a", 20), task("b", 1), task("c", 1)]);
    expect(results).toEqual(["a", "b", "c"]);
    expect(log).toEqual(["start a", "end a", "start b", "end b", "start c", "end c"]);
  });

  it("returns each task's result and keeps going after a failure", async () => {
    const queue = new SerialQueue();
    const failing = queue.run(async () => { throw new Error("boom"); });
    const next = queue.run(async () => 42);
    await expect(failing).rejects.toThrow("boom");
    await expect(next).resolves.toBe(42);
  });
});
