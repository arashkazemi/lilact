import { ErrorBoundary, useEffect, useState } from "lilact";

function Rendering() {
  throw new Error("thrown while rendering");
}

function Effect() {
  useEffect(() => {
    throw new Error("thrown in an effect");
  }, []);
  return <p>You can't see this for long.</p>;
}

function Failed({ error, reset }) {
  return (
    <div className="card" role="alert">
      <h3>This part has failed</h3>
      <p className="soft">{error.message}, at line {error.lineNumber + 1}</p>
      <button onClick={reset}>try again</button>
    </div>
  );
}

const children = {
  fine: () => <p className="card">Everything is fine.</p>,
  render: Rendering,
  effect: Effect,
};

export default function App() {
  const [name, setName] = useState("fine");
  const Child = children[name];

  return (
    <div className="stack">
      <div className="row">
        {Object.keys(children).map(x => (
          <button key={x} className={x === name ? "primary" : ""} onClick={() => setName(x)}>{x}</button>
        ))}
      </div>
      <p className="soft">The rest of the page is not affected. Choose "fine" and try again.</p>

      <ErrorBoundary Fallback={Failed} onError={(error, info) => console.log(info.componentStackLog)}>
        <Child />
      </ErrorBoundary>
    </div>
  );
}
