import { pauseTimers, resumeTimers, useEffect, useState } from "lilact";

function Bar({ period }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep(n => (n + 1) % 21), period);
    return () => clearInterval(timer);
  }, [period]);

  return <pre>{"█".repeat(step).padEnd(20, "░")} every {period} ms</pre>;
}

export default function App() {
  const [isPaused, setPaused] = useState(false);

  function toggle() {
    if (isPaused) resumeTimers();
    else pauseTimers();
    setPaused(!isPaused);
  }

  return (
    <div className="stack">
      <button className="primary" onClick={toggle}>{isPaused ? "resume" : "pause"} all</button>
      <div>
        <Bar period={60} />
        <Bar period={140} />
        <Bar period={300} />
      </div>
    </div>
  );
}
