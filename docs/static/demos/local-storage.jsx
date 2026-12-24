import { useLocalStorage } from "lilact";

export default function Note() {
  // the parts of the key are joined, so it doesn't collide with the other ones
  const [note, setNote] = useLocalStorage(["lilact-examples", "note"], "");

  return (
    <div className="stack">
      <textarea
        value={note}
        onChange={e => setNote(e.target.value)}
        rows={6}
        placeholder="Write something, then press restart."
        aria-label="Note"
        style={{ width: "100%" }}
      />
      <div className="row">
        <button onClick={() => setNote("")} disabled={!note}>clear</button>
        <span className="soft">{note.length} characters are saved</span>
      </div>
    </div>
  );
}
