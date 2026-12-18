import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import land from "./data/osm-world.json";

export function createWorldMap(container) {
  const map = L.map(container, {
    minZoom: 0,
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

export function routeSegments(stops) {
  if (!stops.length) return [];
  const segments = [[[stops[0].latitude, stops[0].longitude]]];

  for (let index = 1; index < stops.length; index += 1) {
    const previous = stops[index - 1];
    const current = stops[index];
    const delta = current.longitude - previous.longitude;
    const segment = segments[segments.length - 1];
    if (Math.abs(delta) <= 180) {
      segment.push([current.latitude, current.longitude]);
      continue;
    }

    const adjusted = current.longitude + (delta > 180 ? -360 : 360);
    const boundary = delta > 180 ? -180 : 180;
    const latitude = adjusted === previous.longitude
      ? current.latitude
      : previous.latitude + (current.latitude - previous.latitude) *
        (boundary - previous.longitude) / (adjusted - previous.longitude);
    segment.push([latitude, boundary]);
    segments.push([[latitude, -boundary], [current.latitude, current.longitude]]);
  }
  return segments;
}

export function drawRoute(map, stops) {
  const layer = L.layerGroup().addTo(map);
  L.polyline(routeSegments(stops), { color: "#b22536", weight: 3 }).addTo(layer);
  stops.forEach((stop, index) => {
    const color = index === 0 ? "#176237" : index === stops.length - 1 ? "#762a7b" : "#b22536";
    L.circleMarker([stop.latitude, stop.longitude], {
      radius: index === 0 || index === stops.length - 1 ? 8 : 5,
      color: "#ffffff",
      weight: 2,
      fillColor: color,
      fillOpacity: 1,
    }).addTo(layer);
  });
  return layer;
}

export default function WorldMap({ stops }) {
  const mapElement = useRef(null);
  const mapInstance = useRef(null);

  useEffect(() => {
    mapInstance.current = createWorldMap(mapElement.current);
    return () => {
      mapInstance.current.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    if (!stops?.length) return undefined;
    const layer = drawRoute(mapInstance.current, stops);
    return () => layer.remove();
  }, [stops]);

  return <div ref={mapElement} className="world-map" role="region" aria-label="World map" />;
}
