import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createWorldMap } from "./WorldMap.jsx";
import App from "./App.jsx";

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
});
