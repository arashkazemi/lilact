import { Suspense, Spinner, useState } from "lilact";

// Throws a promise while the value is not ready. That is what Suspense waits for.
function createResource(delay, value) {
  let isReady = false;
  const promise = new Promise(resolve => setTimeout(resolve, delay)).then(() => { isReady = true; });

  return {
    read() {
      if (!isReady) throw promise;
      return value;
    },
  };
}

const load = () => ({
  profile: createResource(900, "Ada Lovelace"),
  posts: createResource(1800, ["On the engine", "Notes, A to G"]),
});

const Profile = ({ resource }) => <h2>{resource.read()}</h2>;

const Posts = ({ resource }) => (
  <ul className="list">{resource.read().map(title => <li key={title}>{title}</li>)}</ul>
);

export default function App() {
  const [data, setData] = useState(load);

  return (
    <>
      <p><button onClick={() => setData(load())}>load again</button></p>
      <Suspense minDelay={200} minShowTime={400} fallback={<Spinner size={28} style={{ height: 120 }} />}>
        <Profile resource={data.profile} />
        <Posts resource={data.posts} />
      </Suspense>
    </>
  );
}
