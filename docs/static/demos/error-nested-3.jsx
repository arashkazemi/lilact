import Imported from "./error-component-stack.jsx";

export default function App() {
  return (
    <div className="stack">
      <p className="soft">The part below is in error-component-stack.jsx.</p>
      <div className="card"><Imported /></div>
    </div>
  );
}
