import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import land from "./data/osm-world.json";

export function createWorldMap(container) {
  const map = L.map(container, {
    minZoom: 1,
    maxZoom: 5,
    attributionControl: true,
  });

  L.geoJSON(land, {
    style: { color: "#8da9a0", weight: 1, fillColor: "#b9d1c1", fillOpacity: 1 },
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);
  map.fitBounds([[-85, -180], [85, 180]]);

  return map;
}

export default function WorldMap() {
  const mapElement = useRef(null);

  useEffect(() => {
    const map = createWorldMap(mapElement.current);
    return () => map.remove();
  }, []);

  return <div ref={mapElement} className="world-map" role="region" aria-label="World map" />;
}
