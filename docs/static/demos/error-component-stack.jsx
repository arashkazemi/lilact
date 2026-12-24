import { useState } from "lilact";

function Leaf() {
  throw new Error("The leaf has failed.");
}

const Branch = () => <div><Leaf /></div>;

const Tree = () => <section><Branch /></section>;

export default function App() {
  const [isBroken, setBroken] = useState(false);

  return (
    <div className="stack">
      <p>Nothing of the failed render reaches the page, so this text remains.</p>
      <button className="primary" onClick={() => setBroken(true)}>draw the tree</button>
      {isBroken && <Tree />}
    </div>
  );
}
