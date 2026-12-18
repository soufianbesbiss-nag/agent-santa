import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createWorldMap, drawRoute, routeSegments } from "./WorldMap.jsx";
import App from "./App.jsx";
import RouteStatus from "./RouteStatus.jsx";
import RouteOverview from "./RouteOverview.jsx";
import { OFFLINE_ROUTE, ROUTE_URL } from "./route.js";

const leaflet = vi.hoisted(() => {
  const map = { fitBounds: vi.fn(), remove: vi.fn() };
  const layer = { addTo: vi.fn(), remove: vi.fn() };
  layer.addTo.mockReturnValue(layer);
  return {
    map: vi.fn(() => map),
    geoJSON: vi.fn(() => ({ addTo: vi.fn() })),
    layerGroup: vi.fn(() => layer),
    polyline: vi.fn(() => ({ addTo: vi.fn() })),
    circleMarker: vi.fn(() => ({ addTo: vi.fn() })),
    instance: map,
    layer,
  };
});

vi.mock("leaflet", () => leaflet);

describe("Where's Santa? page", () => {
  it("renders the page's main heading", () => {
    const markup = renderToStaticMarkup(<App />);

    expect(markup).toMatch(/<h1>Where&#x27;s Santa\?<\/h1>/);
    expect(markup).toMatch(/role="region" aria-label="World map"/);
  });

  it("initializes a local world map with OpenStreetMap attribution", () => {
    const container = {};

    expect(createWorldMap(container)).toBe(leaflet.instance);
    expect(leaflet.map).toHaveBeenCalledWith(container, expect.objectContaining({ minZoom: 0 }));
    const [land, options] = leaflet.geoJSON.mock.calls[0];
    expect(land.type).toBe("FeatureCollection");
    expect(land.features.length).toBeGreaterThan(0);
    expect(options.attribution).toContain("OpenStreetMap");
    expect(leaflet.instance.fitBounds).toHaveBeenCalledWith([[-85, -180], [85, 180]]);
  });

  it("renders loading and the appropriate route source", () => {
    expect(renderToStaticMarkup(<RouteStatus route={null} />)).toContain("Loading Santa&#x27;s route…");
    expect(renderToStaticMarkup(<RouteStatus route={{ source: "offline", stops: OFFLINE_ROUTE }} />))
      .toContain("Route: offline demo fixture (Google route unavailable).");
    const google = renderToStaticMarkup(
      <RouteStatus route={{ source: "google", total: 24, stops: Array(12).fill({}) }} />,
    );
    expect(google).toContain(ROUTE_URL.replace("&", "&amp;"));
    expect(google).toContain("2019 snapshot (12 of 24 stops). Not live.");
  });

  it("lists a different route in order with UTC times and escaped names", () => {
    const stops = [
      { id: "a", name: "Northern <Start>", arrival: Date.UTC(2019, 11, 24, 0, 5) },
      { id: "b", name: "Frost & Snow", arrival: Date.UTC(2019, 11, 24, 10, 0) },
      { id: "c", name: "X".repeat(120), arrival: Date.UTC(2019, 11, 25, 23, 9) },
    ];
    const markup = renderToStaticMarkup(<RouteOverview stops={stops} />);
    expect(markup).toContain("Santa&#x27;s route");
    expect(markup).toMatch(/Start<\/span>.*Northern &lt;Start&gt;.*24 Dec 00:05 UTC/);
    expect(markup).toMatch(/1<\/span>.*Frost &amp; Snow.*24 Dec 10:00 UTC/);
    expect(markup).toMatch(/End<\/span>.*X{120}.*25 Dec 23:09 UTC/);
    expect(markup.indexOf("Northern")).toBeLessThan(markup.indexOf("Frost"));
    expect(markup.indexOf("Frost")).toBeLessThan(markup.indexOf("X".repeat(120)));
    expect(renderToStaticMarkup(<RouteOverview stops={[]} />)).toBe("");
  });

  it("draws a connected route and distinct endpoints for each stop", () => {
    const stops = [
      { latitude: 10, longitude: 20 },
      { latitude: 30, longitude: 40 },
      { latitude: 50, longitude: 60 },
    ];
    expect(drawRoute(leaflet.instance, stops)).toBe(leaflet.layer);
    expect(leaflet.polyline).toHaveBeenCalledWith(
      [[[10, 20], [30, 40], [50, 60]]],
      expect.any(Object),
    );
    const markers = leaflet.circleMarker.mock.calls;
    expect(markers.map(([coordinates]) => coordinates)).toEqual([[10, 20], [30, 40], [50, 60]]);
    expect(markers[0][1].fillColor).not.toBe(markers[1][1].fillColor);
    expect(markers[2][1].fillColor).not.toBe(markers[1][1].fillColor);
    expect(markers[0][1].fillColor).not.toBe(markers[2][1].fillColor);
  });

  it("crosses the antimeridian at the map edges instead of drawing across the world", () => {
    expect(routeSegments([
      { latitude: 10, longitude: 170 },
      { latitude: 20, longitude: -170 },
      { latitude: 30, longitude: 170 },
    ])).toEqual([
      [[10, 170], [15, 180]],
      [[15, -180], [20, -170], [25, -180]],
      [[25, 180], [30, 170]],
    ]);
    expect(routeSegments([
      { latitude: 10, longitude: 180 },
      { latitude: 20, longitude: -180 },
    ])).toEqual([[[10, 180], [20, 180]], [[20, -180], [20, -180]]]);
  });
});
