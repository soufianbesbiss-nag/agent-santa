import { afterEach, describe, expect, it, vi } from "vitest";
import { loadRoute, OFFLINE_ROUTE, readGoogleRoute, ROUTE_URL } from "./route.js";

function destination(index) {
  const sample = OFFLINE_ROUTE[index % OFFLINE_ROUTE.length];
  return {
    id: `stop-${index}`,
    city: index === 0 ? sample.name : `Stop ${index}`,
    arrival: OFFLINE_ROUTE[0].arrival + index * 60_000,
    location: { lat: sample.latitude, lng: sample.longitude },
    ignored: "not part of the stop contract",
  };
}

function response(data) {
  return { ok: true, json: vi.fn().mockResolvedValue(data) };
}

afterEach(() => {
  vi.useRealTimers();
});

describe("Google route data", () => {
  it("maps valid stops, drops the repeated return, and samples evenly", () => {
    const destinations = Array.from({ length: 24 }, (_, index) => destination(index));
    destinations.splice(3, 0, { ...destination(30), location: { lat: 91, lng: 0 } });
    destinations.push({ ...destination(24), city: destinations[0].city });

    const route = readGoogleRoute({ destinations });
    expect(route.source).toBe("google");
    expect(route.total).toBe(24);
    expect(route.stops.map((stop) => stop.id)).toEqual(
      Array.from({ length: 12 }, (_, index) => `stop-${Math.round(index * 23 / 11)}`),
    );
    expect(route.stops[0]).toEqual({
      id: "stop-0",
      name: OFFLINE_ROUTE[0].name,
      latitude: OFFLINE_ROUTE[0].latitude,
      longitude: OFFLINE_ROUTE[0].longitude,
      arrival: OFFLINE_ROUTE[0].arrival,
    });
  });

  it("accepts coordinate boundaries and special characters while excluding invalid entries", () => {
    const destinations = Array.from({ length: 12 }, (_, index) => destination(index));
    destinations[1] = {
      ...destinations[1],
      city: "  Noël <North> & Friends  ",
      location: { lat: -90, lng: 180 },
    };
    destinations.push(
      null,
      { ...destination(20), id: " " },
      { ...destination(21), city: "" },
      { ...destination(22), arrival: Date.UTC(2019, 11, 26) },
      { ...destination(23), arrival: NaN },
      { ...destination(24), location: { lat: 0, lng: -181 } },
      { ...destination(25), location: { lat: Infinity, lng: 0 } },
    );
    const route = readGoogleRoute({ destinations });
    expect(route.total).toBe(12);
    expect(route.stops[1]).toMatchObject({
      name: "Noël <North> & Friends",
      latitude: -90,
      longitude: 180,
    });
  });

  it("rejects malformed or insufficient routes without removing a different final stop", () => {
    expect(readGoogleRoute(null)).toBeNull();
    expect(readGoogleRoute({ destinations: {} })).toBeNull();
    expect(readGoogleRoute({ destinations: Array.from({ length: 11 }, (_, i) => destination(i)) })).toBeNull();
    const stops = Array.from({ length: 12 }, (_, index) => destination(index));
    expect(readGoogleRoute({ destinations: stops }).stops.at(-1).id).toBe("stop-11");
    stops[11].city = stops[0].city;
    expect(readGoogleRoute({ destinations: stops })).toBeNull();
  });
});

describe("route loading", () => {
  it("loads a synthetic route and passes an abort signal to the request", async () => {
    const fetchRoute = vi.fn().mockResolvedValue(
      response({ destinations: Array.from({ length: 12 }, (_, i) => destination(i)) }),
    );
    const result = await loadRoute({ fetchRoute });
    expect(result).toMatchObject({ source: "google", total: 12 });
    expect(fetchRoute).toHaveBeenCalledWith(ROUTE_URL, { signal: expect.any(AbortSignal) });
  });

  it("skips the network when offline mode is selected", async () => {
    const fetchRoute = vi.fn();
    expect(await loadRoute({ search: "?route=offline", fetchRoute })).toEqual({
      source: "offline",
      stops: OFFLINE_ROUTE,
    });
    expect(fetchRoute).not.toHaveBeenCalled();
  });

  it.each([
    ["network error", () => Promise.reject(new TypeError("network"))],
    ["HTTP error", () => Promise.resolve({ ok: false, status: 503 })],
    ["invalid JSON", () => Promise.resolve({ ok: true, json: () => Promise.reject(new SyntaxError()) })],
    ["invalid data", () => Promise.resolve(response({ destinations: [] }))],
  ])("falls back on %s", async (_, fetchRoute) => {
    expect(await loadRoute({ fetchRoute })).toEqual({ source: "offline", stops: OFFLINE_ROUTE });
  });

  it("times out after five seconds, aborts the request and ignores a late response", async () => {
    vi.useFakeTimers();
    let resolveRequest;
    let requestSignal;
    const fetchRoute = vi.fn((_, options) => {
      requestSignal = options.signal;
      return new Promise((resolve) => { resolveRequest = resolve; });
    });
    const pending = loadRoute({ fetchRoute });
    await vi.advanceTimersByTimeAsync(4999);
    expect(requestSignal.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(await pending).toEqual({ source: "offline", stops: OFFLINE_ROUTE });
    expect(requestSignal.aborted).toBe(true);
    resolveRequest(response({ destinations: Array.from({ length: 12 }, (_, i) => destination(i)) }));
    await Promise.resolve();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("cancels without returning a fallback even if the request ignores abort", async () => {
    const controller = new AbortController();
    const pending = loadRoute({ signal: controller.signal, fetchRoute: () => new Promise(() => {}) });
    controller.abort();
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
  });
});
