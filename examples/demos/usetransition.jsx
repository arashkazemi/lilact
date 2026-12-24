import { useTransition, useState, useId } from "lilact";

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

export default function Settings() {
  const [name, setName] = useState("Ada");
  const [saved, setSaved] = useState("Ada");
  const [isPending, startTransition] = useTransition();
  const id = useId();

  const save = () => startTransition(async () => {
    await wait(1000);
    setSaved(name);
  });

  return (
    <div className="stack">
      <label htmlFor={id}>Your name</label>
      <div className="row">
        <input id={id} value={name} onChange={e => setName(e.target.value)} />
        <button className="primary" onClick={save} disabled={isPending || name === saved}>
          {isPending ? "saving..." : "save"}
        </button>
      </div>
      <p className="soft">On the server: {saved}</p>
    </div>
  );
}
