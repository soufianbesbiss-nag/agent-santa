const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatArrival(arrival) {
  const date = new Date(arrival);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${hours}:${minutes} UTC`;
}

export default function RouteOverview({ stops }) {
  if (!stops?.length) return null;

  return (
    <section className="route-overview" aria-labelledby="route-heading">
      <h2 id="route-heading">Santa&apos;s route</h2>
      <ol className="route-list">
        {stops.map((stop, index) => {
          const label = index === 0 ? "Start" : index === stops.length - 1 ? "End" : String(index);
          return (
            <li key={`${stop.id}-${index}`} className="route-stop">
              <span className="route-stop-label">{label}</span>
              <span className="route-stop-name">{stop.name}</span>
              <time dateTime={new Date(stop.arrival).toISOString()}>{formatArrival(stop.arrival)}</time>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
