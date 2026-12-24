import { useSyncExternalStore } from "lilact";

// A plain object that knows nothing about Lilact. The libraries that keep a state work like this.
const basket = {
  items: [],
  listeners: new Set(),

  subscribe(listener) {
    basket.listeners.add(listener);
    return () => basket.listeners.delete(listener);
  },

  add(name) {
    basket.items = [...basket.items, name]; // a new array, so the change is noticed
    basket.listeners.forEach(listener => listener());
  },
};

const useBasket = () => useSyncExternalStore(basket.subscribe, () => basket.items);

function Total() {
  return <p>In the basket: <b className="number">{useBasket().length}</b></p>;
}

function List() {
  return <ul className="list">{useBasket().map((name, i) => <li key={i}>{name}</li>)}</ul>;
}

export default function App() {
  return (
    <div className="stack">
      <div className="row">
        {["apple", "bread", "tea"].map(name =>
          <button key={name} onClick={() => basket.add(name)}>{name}</button>
        )}
      </div>
      <Total />
      <List />
    </div>
  );
}
