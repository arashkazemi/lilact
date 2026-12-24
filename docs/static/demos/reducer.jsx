import { useReducer, useState } from "lilact";

function reducer(items, action) {
  switch (action.type) {
    case "add":
      return [...items, { id: Date.now(), text: action.text, isDone: false }];
    case "toggle":
      return items.map(x => x.id === action.id ? { ...x, isDone: !x.isDone } : x);
    case "remove":
      return items.filter(x => x.id !== action.id);
  }
  throw new Error(`Unknown action: ${action.type}`);
}

const initialItems = [
  { id: 1, text: "read the docs", isDone: true },
  { id: 2, text: "ship it", isDone: false },
];

export default function Todos() {
  const [items, dispatch] = useReducer(reducer, initialItems);
  const [text, setText] = useState("");

  function add(event) {
    event.preventDefault();
    if (!text.trim()) return;
    dispatch({ type: "add", text: text.trim() });
    setText("");
  }

  return (
    <div className="stack">
      <form className="row" onSubmit={add}>
        <input
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="new item"
          aria-label="New item"
        />
        <button className="primary">add</button>
      </form>

      <ul className="list">
        {items.map(({ id, text, isDone }) => (
          <li key={id}>
            <label className={isDone ? "soft" : ""}>
              <input type="checkbox" checked={isDone} onChange={() => dispatch({ type: "toggle", id })} />
              {text}
            </label>
            <button onClick={() => dispatch({ type: "remove", id })}>remove</button>
          </li>
        ))}
      </ul>

      <p className="soft">{items.filter(x => !x.isDone).length} left</p>
    </div>
  );
}
