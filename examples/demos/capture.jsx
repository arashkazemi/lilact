import { useState } from "lilact";

const names = ["outer", "middle", "inner"];

export default function Capture() {
  const [steps, setSteps] = useState([]);
  const [stop, setStop] = useState(null);

  const add = step => setSteps(list => [...list, step]);

  // makes the boxes from the inner one to the outer one
  const boxes = names.reduceRight((content, name) => (
    <div
      className="card"
      style={{ cursor: "pointer" }}
      onClickCapture={() => {
        if (name === names[0]) setSteps([]);
        add(`capture ${name}`);
      }}
      onClick={event => {
        add(`bubble ${name}`);
        if (stop === name) event.stopPropagation();
      }}
    >
      <p className="soft">{name}</p>
      {content}
    </div>
  ), null);

  return (
    <div className="stack">
      {boxes}
      <label>
        <input type="checkbox" checked={stop === "middle"} onChange={e => setStop(e.target.checked ? "middle" : null)} />
        stop at the middle one
      </label>
      <ol style={{ margin: 0 }}>
        {steps.length ? steps.map((step, i) => <li key={i}>{step}</li>) : "Click on the inner box."}
      </ol>
    </div>
  );
}
