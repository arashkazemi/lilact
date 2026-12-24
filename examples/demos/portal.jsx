import { createPortal, useEffect, useState } from "lilact";

// It is drawn in #modal-root, that is outside of the element that the demo is drawn in.
function Toast({ children, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, []);

  return createPortal(
    <div className="card row" role="status" style={{ position: "fixed", right: 20, top: 20 }}>
      {children}
      <button onClick={onClose}>close</button>
    </div>,
    document.getElementById("modal-root")
  );
}

export default function App() {
  const [isOpen, setOpen] = useState(false);

  return (
    <div className="stack" style={{ transform: "rotate(-1deg)", overflow: "hidden" }}>
      <p>This box is rotated and hides what goes out of it. The message is not affected.</p>
      <button className="primary" onClick={() => setOpen(true)} disabled={isOpen}>show a message</button>
      {isOpen && <Toast onClose={() => setOpen(false)}>It is saved.</Toast>}
    </div>
  );
}
