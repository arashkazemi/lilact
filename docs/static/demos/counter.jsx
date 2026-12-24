import { useState } from "lilact";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div className="stack">
      <div className="number">{count}</div>
      <div className="row">
        <button className="primary" onClick={() => setCount(n => n + 1)}>add one</button>
        <button onClick={() => setCount(0)} disabled={count === 0}>reset</button>
      </div>
      <p className="soft">
        {count === 0 ? "Nothing yet." : `Clicked ${count} ${count === 1 ? "time" : "times"}.`}
      </p>
    </div>
  );
}
