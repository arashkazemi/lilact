import { useEffect, useRef, useState } from "lilact";

function Dialog({ isOpen, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    if (isOpen) ref.current.showModal();
    else ref.current.close();
  }, [isOpen]);

  // Escape closes it too
  return <dialog ref={ref} onCancel={onClose}>{children}</dialog>;
}

export default function App() {
  const [isOpen, setOpen] = useState(false);
  const [answer, setAnswer] = useState(null);

  function choose(value) {
    setAnswer(value);
    setOpen(false);
  }

  return (
    <div className="stack">
      <button className="primary" onClick={() => setOpen(true)}>delete the file</button>
      {answer && <p className="soft">You chose to {answer} it.</p>}

      <Dialog isOpen={isOpen} onClose={() => setOpen(false)}>
        <h2>Delete the file?</h2>
        <p className="soft">It can't be undone.</p>
        <div className="row">
          <button className="primary" onClick={() => choose("delete")}>delete</button>
          <button onClick={() => choose("keep")}>keep</button>
        </div>
      </Dialog>
    </div>
  );
}
