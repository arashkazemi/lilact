import { forwardRef, useImperativeHandle, useRef, useState } from "lilact";

// The parent gets the input element itself.
const Field = forwardRef((props, ref) => <input {...props} ref={ref} />);

// The parent gets only these two methods.
const Dice = forwardRef(function Dice({ sides = 6 }, ref) {
  const [value, setValue] = useState(1);

  useImperativeHandle(ref, () => ({
    roll: () => setValue(1 + Math.floor(Math.random() * sides)),
    reset: () => setValue(1),
  }), [sides]);

  return <div className="number">{value}</div>;
});

export default function App() {
  const field = useRef(null);
  const dice = useRef(null);

  return (
    <div className="stack">
      <div className="row">
        <Field ref={field} defaultValue="select this text" />
        <button onClick={() => field.current.select()}>select</button>
      </div>
      <hr style={{ width: "100%" }} />
      <Dice ref={dice} />
      <div className="row">
        <button className="primary" onClick={() => dice.current.roll()}>roll</button>
        <button onClick={() => dice.current.reset()}>reset</button>
      </div>
    </div>
  );
}
