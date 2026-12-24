import { useRef, useState, SplitPane } from "lilact";

export default function App() {
  const pane = useRef(null);
  const [position, setPosition] = useState(0.35);
  const [mode, setMode] = useState("horizontal");

  return (
    <div className="stack" style={{ justifyItems: "stretch" }}>
      <div className="row">
        <button onClick={() => setMode(mode === "horizontal" ? "vertical" : "horizontal")}>turn</button>
        <button onClick={() => pane.current.setPosition(0.5)}>center</button>
        <span className="soft">{Math.round(position * 100)}%</span>
      </div>

      <div className="card" style={{ height: 260, padding: 0, overflow: "hidden" }}>
        <SplitPane
          ref={pane}
          mode={mode}
          position={position}
          min={0.2}
          max={0.8}
          splitterSize={8}
          splitterStyle={{ background: "#242728" }}
          onSizeChange={setPosition}
        >
          <div style={{ padding: 16 }}>first</div>
          <div style={{ padding: 16 }}>second</div>
        </SplitPane>
      </div>
    </div>
  );
}
