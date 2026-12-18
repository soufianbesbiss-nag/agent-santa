import { ROUTE_URL } from "./route.js";

export default function RouteStatus({ route }) {
  if (!route) return <p className="welcome-message" role="status">Loading Santa&apos;s route…</p>;

  if (route.source === "google") {
    return (
      <p className="welcome-message" role="status">
        Route: <a href={ROUTE_URL}>Google Santa Tracker</a>, 2019 snapshot
        {" "}({route.stops.length} of {route.total} stops). Not live.
      </p>
    );
  }

  return (
    <p className="welcome-message" role="status">
      Route: offline demo fixture (Google route unavailable).
    </p>
  );
}
