import { Provider, useSelector, useDispatch, connect } from "lilact";
import { createStore } from "redux";

function reducer(state = { count: 3, price: 12 }, action) {
  switch (action.type) {
    case "add": return { ...state, count: state.count + 1 };
    case "remove": return { ...state, count: Math.max(0, state.count - 1) };
    default: return state;
  }
}

const store = createStore(reducer);

// with hooks
function Quantity() {
  const count = useSelector(state => state.count);
  const dispatch = useDispatch();

  return (
    <div className="row">
      <button onClick={() => dispatch({ type: "remove" })} disabled={count === 0} aria-label="Remove">−</button>
      <span className="number">{count}</span>
      <button onClick={() => dispatch({ type: "add" })} aria-label="Add">+</button>
    </div>
  );
}

// with connect
const Total = connect(
  state => ({ total: state.count * state.price }),
  { onAdd: () => ({ type: "add" }) }
)(({ total, onAdd }) => (
  <div className="card row">
    <span>Total: ${total}</span>
    <button onClick={onAdd}>one more</button>
  </div>
));

export default function App() {
  return (
    <Provider store={store}>
      <div className="stack">
        <Quantity />
        <Total />
      </div>
    </Provider>
  );
}
