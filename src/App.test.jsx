import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createWorldMap } from "./WorldMap.jsx";
import App from "./App.jsx";
import RouteStatus from "./RouteStatus.jsx";
import { OFFLINE_ROUTE, ROUTE_URL } from "./route.js";

const leaflet = vi.hoisted(() => {
  const map = { fitBounds: vi.fn(), remove: vi.fn() };
  return {
    map: vi.fn(() => map),
    geoJSON: vi.fn(() => ({ addTo: vi.fn() })),
    instance: map,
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
    expect(leaflet.map).toHaveBeenCalledWith(container, expect.any(Object));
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
});
