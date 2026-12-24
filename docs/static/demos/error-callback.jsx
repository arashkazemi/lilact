export default function App() {
  return (
    <div className="stack">
      <button onClick={() => { doUnknown(); }}>with curly brackets</button>

      <button onClick={() => doUnknown()}>without curly brackets</button>

      <button onClick={() => setTimeout(() => doUnknown(), 300)}>in a timer</button>

      <button onClick={async () => {
        await fetch("demos/error-callback.jsx");
        doUnknown();
      }}>after a request</button>
    </div>
  );
}
