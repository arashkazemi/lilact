import { pauseUpdates, resumeUpdates, useEffect, useRef, useState } from "lilact";

// It has its own state, that the paused component doesn't know about.
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCount(n => n + 1), 100);
    return () => clearInterval(timer);
  }, []);

  return <div className="number">{count}</div>;
}

const Panel = ({ title, note }) => (
  <section className="card">
    <h3>{title}</h3>
    <Counter />
    <p className="soft">note: {note}</p>
  </section>
);

export default function App() {
  const [note, setNote] = useState("hello");
  const [isPaused, setPaused] = useState(false);
  const first = useRef(null);

  function toggle() {
    if (isPaused) resumeUpdates(first);
    else pauseUpdates(first);
    setPaused(!isPaused);
  }

  return (
    <div className="stack">
      <div className="row">
        <button className="primary" onClick={toggle}>{isPaused ? "resume" : "pause"} the first</button>
        <input value={note} onChange={e => setNote(e.target.value)} aria-label="Note" />
      </div>
      <Panel ref={first} title="First" note={note} />
      <Panel title="Second" note={note} />
    </div>
  );
}
