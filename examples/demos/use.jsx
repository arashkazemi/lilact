import { ErrorBoundary, Spinner, Suspense, use, useState } from "lilact";

// It stands for a request to the server.
const load = name => new Promise((resolve, reject) => {
  setTimeout(() => name === "nobody" ? reject(new Error("There is no such user.")) : resolve({ name }), 900);
});

// It waits here until the promise is settled, so the rest is written as if the user is already there.
function User({ request }) {
  const { name } = use(request);
  return <p>Hello {name}!</p>;
}

const Failed = ({ error }) => <p>{error.message}</p>;

export default function App() {
  const [{ name, request }, setUser] = useState(() => ({ name: "Ada", request: load("Ada") }));

  return (
    <div className="stack">
      <div className="row">
        {["Ada", "Alan", "nobody"].map(name =>
          <button key={name} onClick={() => setUser({ name, request: load(name) })}>{name}</button>
        )}
      </div>
      <ErrorBoundary Fallback={Failed} key={name}>
        <Suspense fallback={<Spinner />}>
          <User request={request} />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
