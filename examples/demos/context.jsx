import { createContext, useContext, useState } from "lilact";
import { css } from "@emotion/css";

const Theme = createContext("dark");

const themes = {
  dark: css({ background: "#08090a", color: "#ecedea" }),
  light: css({ background: "#ecedea", color: "#08090a" }),
};

// It has nothing to do with the theme, and doesn't pass it.
function Page() {
  return <Card title="Welcome" />;
}

function Card({ title }) {
  const theme = useContext(Theme);

  return (
    <section className={"card " + themes[theme]}>
      <h2>{title}</h2>
      <p>This card is {theme}.</p>
    </section>
  );
}

export default function App() {
  const [theme, setTheme] = useState("light");

  return (
    <div className="stack">
      <label>
        <input
          type="checkbox"
          checked={theme === "dark"}
          onChange={e => setTheme(e.target.checked ? "dark" : "light")}
        />
        dark
      </label>

      <Theme.Provider value={theme}>
        <Page />
      </Theme.Provider>
    </div>
  );
}
