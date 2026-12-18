export const ROUTE_URL =
  "https://firebasestorage.googleapis.com/v0/b/santa-tracker-firebase.appspot.com/o/route%2Fsanta_en.json?alt=media&2018b";

export const OFFLINE_ROUTE = [
  { id: "village", name: "Snowflake Village", latitude: 78, longitude: 15, arrival: 1577145600000 },
  { id: "harbor", name: "Aurora Harbor", latitude: 64, longitude: -22, arrival: 1577181600000 },
  { id: "forest", name: "Starlight Forest", latitude: 46, longitude: 7, arrival: 1577224800000 },
  { id: "bay", name: "Moonlight Bay", latitude: -33, longitude: 151, arrival: 1577260800000 },
];

const START = Date.UTC(2019, 11, 24);
const END = Date.UTC(2019, 11, 26);
const SAMPLE_SIZE = 12;

function mapDestination(destination) {
  if (!destination || typeof destination !== "object") return null;
  const { id, city, arrival, location } = destination;
  if (
    typeof id !== "string" || !id.trim() ||
    typeof city !== "string" || !city.trim() ||
    !location || typeof location !== "object" ||
    !Number.isFinite(location.lat) || location.lat < -90 || location.lat > 90 ||
    !Number.isFinite(location.lng) || location.lng < -180 || location.lng > 180 ||
    !Number.isSafeInteger(arrival) || arrival < START || arrival >= END
  ) return null;

  return {
    id: id.trim(),
    name: city.trim(),
    latitude: location.lat,
    longitude: location.lng,
    arrival,
  };
}

export function readGoogleRoute(data) {
  if (!data || !Array.isArray(data.destinations)) return null;

  const stops = data.destinations.map(mapDestination).filter(Boolean);
  if (stops.length > 1 && stops[0].name === stops[stops.length - 1].name) {
    stops.pop();
  }
  if (stops.length < SAMPLE_SIZE) return null;

  return {
    source: "google",
    total: stops.length,
    stops: Array.from(
      { length: SAMPLE_SIZE },
      (_, index) => stops[Math.round(index * (stops.length - 1) / (SAMPLE_SIZE - 1))],
    ),
  };
}

export function offlineRoute() {
  return { source: "offline", stops: OFFLINE_ROUTE };
}

function abortError() {
  return new DOMException("Route loading cancelled", "AbortError");
}

export async function loadRoute({ search = "", signal, fetchRoute = globalThis.fetch } = {}) {
  if (signal?.aborted) throw abortError();
  if (new URLSearchParams(search).get("route") === "offline") return offlineRoute();

  const controller = new AbortController();
  let timer;
  let onAbort;
  const cancelled = new Promise((_, reject) => {
    onAbort = () => {
      reject(abortError());
      controller.abort();
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Route request timed out"));
      controller.abort();
    }, 5000);
  });

  try {
    return await Promise.race([
      (async () => {
        const response = await fetchRoute(ROUTE_URL, { signal: controller.signal });
        if (!response.ok) throw new Error(`Route request failed: ${response.status}`);
        const route = readGoogleRoute(await response.json());
        if (!route) throw new Error("Invalid route data");
        return route;
      })(),
      timeout,
      cancelled,
    ]);
  } catch (error) {
    if (signal?.aborted) throw abortError();
    return offlineRoute();
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}
