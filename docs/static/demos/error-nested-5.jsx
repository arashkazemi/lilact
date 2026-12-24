import Imported from "./error-syntax.jsx";

export default function App() {
  return (
    <div className="stack">
      <p className="soft">The part below is in error-syntax.jsx.</p>
      <div className="card"><Imported /></div>
    </div>
  );
}
