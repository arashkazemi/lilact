import { useState } from "lilact";

const initial = { name: "Ada", about: "", size: "m", colors: ["black"], plan: "free", volume: 40, isPublic: true };

export default function Form() {
  const [values, setValues] = useState(initial);
  const set = patch => setValues(previous => ({ ...previous, ...patch }));

  return (
    <div className="stack">
      <div className="row">
        <input value={values.name} maxLength={12} onChange={e => set({ name: e.target.value })} aria-label="Name" />
        <select value={values.size} onChange={e => set({ size: e.target.value })} aria-label="Size">
          <option value="s">small</option>
          <option value="m">medium</option>
          <option value="l">large</option>
        </select>
        <label>
          <input type="checkbox" checked={values.isPublic} onChange={e => set({ isPublic: e.target.checked })} />
          public
        </label>
      </div>

      <textarea value={values.about} onChange={e => set({ about: e.target.value })} placeholder="about" aria-label="About" />

      <div className="row">
        {["free", "team"].map(plan => (
          <label key={plan}>
            <input type="radio" name="plan" checked={values.plan === plan} onChange={() => set({ plan })} />
            {plan}
          </label>
        ))}
        <input
          type="range"
          value={values.volume}
          onChange={e => set({ volume: Number(e.target.value) })}
          aria-label="Volume"
        />
      </div>

      <select
        multiple
        value={values.colors}
        onChange={e => set({ colors: [...e.target.selectedOptions].map(x => x.value) })}
        aria-label="Colors"
      >
        {["black", "white", "gray"].map(color => <option key={color} value={color}>{color}</option>)}
      </select>

      <pre>{JSON.stringify(values, null, 2)}</pre>
      <button onClick={() => setValues(initial)}>reset</button>

      <hr style={{ width: "100%" }} />

      <p className="soft">These keep their own values. The component only gives the first ones.</p>
      <div className="row">
        <input defaultValue="edit me" aria-label="Uncontrolled" />
        <input readOnly defaultValue="read only" aria-label="Read only" />
        <input disabled defaultValue="disabled" aria-label="Disabled" />
      </div>
    </div>
  );
}
