import { memo, useRef, useState } from "lilact";

function RenderCount({ children }) {
  const count = useRef(0);
  count.current++;
  return <li>{children} <span className="soft">rendered {count.current}×</span></li>;
}

const Plain = ({ size }) => <RenderCount>plain, size {size}</RenderCount>;

const Memoized = memo(({ size }) => <RenderCount>memo, size {size}</RenderCount>);

export default function App() {
  const [tick, setTick] = useState(0);
  const [size, setSize] = useState(5);

  return (
    <div className="stack">
      <div className="row">
        <button className="primary" onClick={() => setTick(tick + 1)}>render the parent</button>
        <button onClick={() => setSize(size + 1)}>change the size</button>
      </div>
      <ul className="list">
        <Plain size={size} />
        <Memoized size={size} />
      </ul>
    </div>
  );
}
