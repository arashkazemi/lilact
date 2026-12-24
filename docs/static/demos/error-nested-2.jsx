import Imported from "./error-init.jsx";

export default function App() {
  return (
    <div className="stack">
      <p className="soft">The part below is in error-init.jsx.</p>
      <div className="card"><Imported /></div>
    </div>
  );
}
