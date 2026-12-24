import { DragHandle, useRef, useState } from "lilact";

const WIDTH = 280, HEIGHT = 200, SIZE = 48;

const clamp = (value, max) => Math.min(Math.max(value, 0), max);

export default function App() {
  const [position, setPosition] = useState({ x: 24, y: 24 });
  const [isDragging, setDragging] = useState(false);
  const start = useRef(position);

  return (
    <div className="stack">
      <div className="card" style={{ position: "relative", padding: 0, width: WIDTH, height: HEIGHT, justifySelf: "start" }}>
        <DragHandle
          onStart={() => { start.current = position; setDragging(true); }}
          onDelta={(dx, dy) => setPosition({
            x: clamp(start.current.x + dx, WIDTH - SIZE - 2),
            y: clamp(start.current.y + dy, HEIGHT - SIZE - 2),
          })}
          onEnd={() => setDragging(false)}
          style={{
            position: "absolute",
            left: position.x,
            top: position.y,
            width: SIZE,
            height: SIZE,
            borderRadius: 12,
            background: isDragging ? "#fff" : "#ecedea",
            cursor: isDragging ? "grabbing" : "grab",
          }}
        />
      </div>
      <p className="soft">{position.x}, {position.y}</p>
    </div>
  );
}
