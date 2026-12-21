import { afterEach, expect, test, vi } from "vitest";
import { z } from "zod/mini";
import { fetchIsOnline } from "./bancho";
import { ApiError, get, orNull } from "./client";
import { fetchPeakRank } from "./playerHistory";

vi.mock("./environment", () => ({
  apiTransport: () => ({ origin: "http://internal.example:1234", headers: {} }),
  gameServerOrigin: () => "http://game.internal.example:5678",
}));

afterEach(() => {
  vi.unstubAllGlobals();
});

test.each([
  ["can't be reached", () => Promise.reject(new TypeError("fetch failed"))],
  ["fails", () => Promise.resolve(new Response("", { status: 502 }))],
  ["doesn't answer with JSON", () => Promise.resolve(new Response("<html>"))],
  ["answers with something else", () => Promise.resolve(Response.json({ id: "1" }))],
])("browsers don't learn where the API is if it %s", async (_, answer) => {
  vi.stubGlobal("fetch", answer);
  const error: unknown = await get("/ping", {}, z.object({ id: z.number() })).catch(
    (thrown: unknown) => thrown,
  );
  expect(String(error)).toContain("/ping");
  expect(String(error)).not.toContain("internal.example");
});

test.each([
  ["it doesn't exist", { status: 404, reason: undefined }, null],
  ["it's somebody else's", { status: 403, reason: "not_yours" }, null],
])("is null if %s", async (_, { status, reason }, expected) => {
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json({ reason }, { status })));
  expect(await orNull(get("/ping", {}, z.object({})), "not_yours")).toBe(expected);
});

test("other refusals aren't the same as null", async () => {
  vi.stubGlobal("fetch", () => Promise.resolve(Response.json({ reason: "closed" }, { status: 403 })));
  await expect(orNull(get("/ping", {}, z.object({})), "not_yours")).rejects.toMatchObject({
    reason: "closed",
  });
});

test.each([
  ["can't be reached", () => Promise.reject(new TypeError("fetch failed"))],
  ["fails", () => Promise.resolve(new Response("<html>", { status: 502 }))],
])("nobody is said to be online or offline if the service %s", async (_, answer) => {
  vi.stubGlobal("fetch", answer);
  expect(await fetchIsOnline(1000)).toBeNull();
  await expect(fetchPeakRank({ playerId: 1000, mode: 0, variant: 0 })).rejects.toBeInstanceOf(ApiError);
});

test("browsers always ask the API, whatever they remember", async () => {
  const ask = vi.fn(() => Promise.resolve(Response.json({})));
  vi.stubGlobal("fetch", ask);
  await get("/ping", {}, z.object({}));
  expect(ask).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ cache: "no-store" }));
});
