import { useState, useRef, useEffect } from "lilact";

export default function Stopwatch() {
  const [time, setTime] = useState(0);
  const [isRunning, setRunning] = useState(false);
  const interval = useRef(null);

  function start() {
    const begin = Date.now() - time;
    interval.current = setInterval(() => setTime(Date.now() - begin), 50);
    setRunning(true);
  }

  function stop() {
    clearInterval(interval.current);
    setRunning(false);
  }

  useEffect(() => stop, []);

  return (
    <div className="stack">
      <div className="number">{(time / 1000).toFixed(2)}</div>
      <div className="row">
        <button className="primary" onClick={isRunning ? stop : start}>
          {isRunning ? "stop" : "start"}
        </button>
        <button onClick={() => setTime(0)} disabled={isRunning || time === 0}>reset</button>
      </div>
    </div>
  );
}
