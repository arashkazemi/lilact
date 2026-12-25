import { Activity, useState } from "lilact";

function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}

const tabs = {
  Write: <textarea rows="3" placeholder="Write something, and change the tab" />,
  Count: <Counter />,
};

export default function App() {
  const [current, setCurrent] = useState("Write");

  return (
    <div className="stack">
      <div className="row">
        {Object.keys(tabs).map(name =>
          <button key={name} className={name === current && "primary"} onClick={() => setCurrent(name)}>{name}</button>
        )}
      </div>
      {/* The hidden one stays in the page, with what is typed or counted in it. */}
      {Object.entries(tabs).map(([name, content]) =>
        <Activity key={name} mode={name === current ? "visible" : "hidden"}>{content}</Activity>
      )}
    </div>
  );
}
