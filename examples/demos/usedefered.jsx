import { useState, useDeferredValue, memo } from "lilact";

const words = Array.from({ length: 3000 }, (_, i) => (i * 7919).toString(36) + (i * 104729).toString(36));

const Results = memo(function Results({ query }) {
  const found = words.filter(word => word.includes(query));

  return (
    <>
      <p className="soft">{found.length} of {words.length} for "{query}"</p>
      <ul className="list">
        {found.slice(0, 400).map(word => <li key={word}>{word}</li>)}
      </ul>
    </>
  );
});

export default function Search() {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);

  return (
    <>
      <p>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="search, like 7a"
          aria-label="Search"
        />
      </p>
      <div style={{ opacity: query === deferredQuery ? 1 : 0.5 }}>
        <Results query={deferredQuery} />
      </div>
    </>
  );
}
