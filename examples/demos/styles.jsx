import { useState } from "lilact";
import { css, cx, keyframes, injectGlobal } from "@emotion/css";
import "./styles.css";

injectGlobal({
  h2: { fontSize: 28 },
});

const spin = keyframes`
  to { transform: rotate(1turn) }
`;

const box = css({
  width: 64,
  height: 64,
  borderRadius: 14,
  background: "#ecedea",
  "&:hover": { background: "#fff" },
});

const spinning = css`
  animation: ${spin} 3s linear infinite;
`;

export default function App() {
  const [isSpinning, setSpinning] = useState(true);

  return (
    <div className="stack">
      <h2>Styles</h2>
      <div className={cx(box, isSpinning && spinning)} />
      <button onClick={() => setSpinning(!isSpinning)}>{isSpinning ? "stop" : "spin"}</button>
      <p className="note">This note is styled in styles.css.</p>
    </div>
  );
}
