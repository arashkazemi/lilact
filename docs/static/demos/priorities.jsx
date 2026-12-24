import { useEffect, useLayoutEffect, useInsertionEffect, useState } from "lilact";

function useLoggedEffects(name, n) {
  const log = kind => {
    console.log(`${name}: ${kind} ${n}`);
    return () => console.log(`${name}: cleanup of ${kind} ${n}`);
  };

  // before the browser paints
  useInsertionEffect(() => log("insertion"), [n]);
  useLayoutEffect(() => log("layout"), [n]);

  // after that
  useEffect(() => log("effect"), [n]);

  console.log(`${name}: render ${n}`);
}

function Child({ n }) {
  useLoggedEffects("child", n);
  return <p className="soft">The effects of the child run first.</p>;
}

export default function Parent() {
  const [n, setN] = useState(0);
  useLoggedEffects("parent", n);

  return (
    <div className="stack">
      <button className="primary" onClick={() => setN(n + 1)}>render again</button>
      <Child n={n} />
    </div>
  );
}
