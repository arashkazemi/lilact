import { PropTypes } from "lilact";

function User({ name, age, tags }) {
  return (
    <div className="card">
      <h3>{name ?? "?"}</h3>
      <p className="soft">{age} years old. {tags.join(", ")}</p>
    </div>
  );
}

User.propTypes = {
  name: PropTypes.string.isRequired,
  age: PropTypes.number,
  tags: PropTypes.arrayOf(PropTypes.string),
};

User.defaultProps = {
  tags: ["new"],
};

export default function App() {
  return (
    <div className="stack">
      <User name="Ada" age={36} tags={["math", "engines"]} />

      {/* the name is missing, and the age is not a number */}
      <User age="thirty" />
    </div>
  );
}
