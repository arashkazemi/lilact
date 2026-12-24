import { useState, Transition } from "lilact";

const styles = {
  entering: { opacity: 1, transform: "none" },
  entered: { opacity: 1, transform: "none" },
  exiting: { opacity: 0, transform: "translateX(-24px)" },
  exited: { opacity: 0, transform: "translateX(-24px)" },
};

export default function App() {
  const [isIn, setIn] = useState(false);

  return (
    <div className="stack">
      <button className="primary" onClick={() => setIn(!isIn)}>{isIn ? "exit" : "enter"}</button>

      <Transition
        in={isIn}
        timeout={800}
        onEnter={() => console.log("onEnter")}
        onEntered={() => console.log("onEntered")}
        onExit={() => console.log("onExit")}
        onExited={() => console.log("onExited")}
      >
        {state => <>
          <p>state: {state}</p>
          <div className="card" style={{ transition: "all 800ms", ...styles[state] }}>Hello</div>
        </>}
      </Transition>
    </div>
  );
}
