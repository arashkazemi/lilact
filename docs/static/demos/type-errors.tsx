import { useState } from "lilact";

type Size = "small" | "large";

interface BadgeProps {
  label: string;
  size?: Size;
}

const Badge = ({ label, size = "small" }: BadgeProps) => (
  <div className="card">{label} <span className="soft">{size}</span></div>
);

const add = (a: number, b: number) => a + b;

export default function App() {
  const [count, setCount] = useState(0);

  // It is a string, so 1 is added as a text.
  const next = () => setCount(add(count, "1"));

  return (
    <div className="stack">
      <Badge label="right" size="large" />
      <Badge label="not one of the sizes" size="huge" />
      <Badge label="misspelled" sise="large" />
      <button className="primary" onClick={next}>add one: {count}</button>
    </div>
  );
}
