import { useEffect, useState } from "react";
import "./App.css";
import { loadRoute, offlineRoute } from "./route.js";
import RouteStatus from "./RouteStatus.jsx";
import WorldMap from "./WorldMap.jsx";

export default function App() {
  const [route, setRoute] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    loadRoute({ search: window.location.search, signal: controller.signal }).then(
      (loadedRoute) => {
        if (!controller.signal.aborted) setRoute(loadedRoute);
      },
      (error) => {
        if (!controller.signal.aborted) {
          console.error("Could not load Santa's route", error);
          setRoute(offlineRoute());
        }
      },
    );
    return () => controller.abort();
  }, []);

  return (
    <main className="welcome">
      <p className="eyebrow">Christmas Eve tracker</p>
      <h1>Where&apos;s Santa?</h1>
      <RouteStatus route={route} />
      <WorldMap />
    </main>
  );
}
