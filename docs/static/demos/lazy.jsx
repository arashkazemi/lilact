import { Suspense, Spinner, lazy, useState } from "lilact";

const Stopwatch = lazy(() => require("./stopwatch.jsx"));

export default function App() {
  const [isOpen, setOpen] = useState(false);

  return (
    <div className="stack">
      <button className={isOpen ? "" : "primary"} onClick={() => setOpen(!isOpen)}>
        {isOpen ? "close" : "open"} the stopwatch
      </button>
      {isOpen && (
        <div className="card">
          <Suspense fallback={<Spinner size={28} />}>
            <Stopwatch />
          </Suspense>
        </div>
      )}
    </div>
  );
}
