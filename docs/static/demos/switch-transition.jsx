import { useState, SwitchTransition } from "lilact";
import { injectGlobal } from "@emotion/css";

injectGlobal(`
  .page-enter-active, .page-exit-active { transition: opacity 250ms, transform 250ms }
  .page-enter-active, .page-enter-done { opacity: 1; transform: none }
  .page-exit-active { opacity: 0; transform: translateY(12px) }
  .page-exit-done { opacity: 0; transform: translateY(-12px); pointer-events: none }
`);

const pages = {
  one: "The first page goes out before the second one comes in.",
  two: "Both of them are mounted all the time, so they keep their state.",
};

export default function App() {
  const [page, setPage] = useState("one");

  return (
    <div className="stack" style={{ justifyItems: "stretch" }}>
      <div className="row">
        {Object.keys(pages).map(key => (
          <button key={key} className={key === page ? "primary" : ""} onClick={() => setPage(key)}>{key}</button>
        ))}
      </div>
      <SwitchTransition activeKey={page} mode="out-in" timeout={250} classNames="page">
        {Object.entries(pages).map(([key, text]) => (
          <div key={key} className="card">
            <h2>Page {key}</h2>
            <p className="soft">{text}</p>
            <input placeholder="type here, then switch" aria-label="Text" />
          </div>
        ))}
      </SwitchTransition>
    </div>
  );
}
