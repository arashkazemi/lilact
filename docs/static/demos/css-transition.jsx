import { CSSTransition, useState } from "lilact";
import { injectGlobal } from "@emotion/css";

// The classes begin with the classNames of the transition.
injectGlobal(`
  .bar {
    width: 18px;
    height: 120px;
    border-radius: 6px;
    background: #ecedea;
    transform-origin: bottom;
    transform: scaleY(.1);
    opacity: .3;
    transition: transform 700ms cubic-bezier(.2, .8, .2, 1), opacity 700ms;
  }
  .bar-enter-active, .bar-enter-done { transform: none; opacity: 1 }
  .bar-exit-active, .bar-exit-done { transform: scaleY(.1); opacity: .3 }
`);

export default function App() {
  const [isIn, setIn] = useState(false);

  // one transition, with several children
  return (
    <div className="stack">
      <button className="primary" onClick={() => setIn(!isIn)}>{isIn ? "exit" : "enter"}</button>
      <div className="row" style={{ flexWrap: "nowrap", gap: 8 }}>
        <CSSTransition in={isIn} classNames="bar" timeout={700}>
          {Array.from({ length: 10 }, (_, i) => (
            <div key={i} className="bar" style={{ transitionDelay: `${i * 35}ms` }} />
          ))}
        </CSSTransition>
      </div>
    </div>
  );
}
