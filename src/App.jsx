import "./App.css";
import WorldMap from "./WorldMap.jsx";

export default function App() {
  return (
    <main className="welcome">
      <p className="eyebrow">Christmas Eve tracker</p>
      <h1>Where&apos;s Santa?</h1>
      <p className="welcome-message">Santa&apos;s route is getting ready.</p>
      <WorldMap />
    </main>
  );
}
