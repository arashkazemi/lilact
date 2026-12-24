import Imported from "./error-callback.jsx";

export default function App() {
  return (
    <div className="stack">
      <p className="soft">The part below is in error-callback.jsx.</p>
      <div className="card"><Imported /></div>
    </div>
  );
}
