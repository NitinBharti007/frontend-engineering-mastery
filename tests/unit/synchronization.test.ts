import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { enqueueLearning, learningSync } from "@/lib/learning-sync";

const a = "11111111-1111-4111-8111-111111111111";
const b = "22222222-2222-4222-8222-222222222222";
const account = (userId: string, items: string[] = [], revision = 0) => ({
  kind: "account",
  userId,
  snapshot: { items, track: "intensive", revision, attempts: 0 },
});
const response = (body: unknown) => new Response(JSON.stringify(body));

beforeEach(() => learningSync.forget());
afterEach(async () => {
  await vi.waitFor(() => expect(learningSync.busy()).toBe(false));
  learningSync.forget();
});

it("retains failed writes and retries with the same operation ID", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(response(account(a)))
    .mockResolvedValueOnce(response(account(a)))
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(response(account(a)))
    .mockResolvedValueOnce(response(account(a, ["m:1"], 1)));
  vi.stubGlobal("fetch", fetcher);
  await learningSync.retry();
  expect(enqueueLearning({ add: ["m:1"], remove: [] })).toBe(true);
  await vi.waitFor(() => expect(learningSync.busy()).toBe(false));
  expect(learningSync.get().pending).toBe(1);
  expect(learningSync.get().snapshot?.items).toEqual(["m:1"]);
  await learningSync.retry();
  expect(learningSync.get().pending).toBe(0);
  expect(learningSync.get().status).toBe("synced");
  const failedWrite = JSON.parse(fetcher.mock.calls[2][1].body);
  const retriedWrite = JSON.parse(fetcher.mock.calls[4][1].body);
  expect(failedWrite.userId).toBe(a);
  expect(retriedWrite).toEqual(failedWrite);
  expect(failedWrite.patch.id).toMatch(/^[0-9a-f-]{36}$/i);
});

it("does not send pending account A changes after switching to account B", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(response(account(a)))
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(response(account(b, ["m:2"], 1)));
  vi.stubGlobal("fetch", fetcher);
  await learningSync.retry();
  enqueueLearning({ add: ["m:1"], remove: [] });
  await vi.waitFor(() => expect(learningSync.busy()).toBe(false));
  await learningSync.retry();
  expect(learningSync.get().userId).toBe(b);
  expect(learningSync.get().snapshot?.items).toEqual(["m:2"]);
  expect(learningSync.get().pending).toBe(0);
  expect(fetcher).toHaveBeenCalledTimes(3);
});

it("ignores a stale response after forgetting identity", async () => {
  let finish!: (value: Response) => void;
  vi.stubGlobal(
    "fetch",
    vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    ),
  );
  const pending = learningSync.retry();
  learningSync.forget();
  finish(response(account(a, ["m:1"])));
  await pending;
  expect(learningSync.get().userId).toBeNull();
  expect(learningSync.get().snapshot).toBeNull();
  expect(fetch).toHaveBeenCalledTimes(1);
});

it("revalidates after an invalidated in-flight request only when explicitly requested", async () => {
  let finish!: (value: Response) => void;
  const fetcher = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    )
    .mockResolvedValueOnce(response({ kind: "guest" }));
  vi.stubGlobal("fetch", fetcher);
  const pending = learningSync.retry();
  learningSync.forget();
  expect(fetcher).toHaveBeenCalledTimes(1);
  await learningSync.retry();
  finish(response(account(a, ["m:1"])));
  await pending;
  await vi.waitFor(() => expect(learningSync.get().mode).toBe("guest"));
  expect(learningSync.get().snapshot).toBeNull();
  expect(fetcher).toHaveBeenCalledTimes(2);
});
