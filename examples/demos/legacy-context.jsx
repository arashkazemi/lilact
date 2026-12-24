import { Component, PropTypes } from "lilact";

class Site extends Component {
  static childContextTypes = { language: PropTypes.string, color: PropTypes.string };

  getChildContext() {
    return { language: "en", color: "white" };
  }

  render() {
    return this.props.children;
  }
}

// It changes one of the members, and the other one is kept.
class Section extends Component {
  static childContextTypes = { color: PropTypes.string };

  getChildContext() {
    return { color: "gray" };
  }

  render() {
    return this.props.children;
  }
}

class Label extends Component {
  static contextTypes = { language: PropTypes.string, color: PropTypes.string };

  render() {
    return <div className="card">{this.props.name}: {JSON.stringify(this.context)}</div>;
  }
}

export default function App() {
  return (
    <div className="stack">
      <Site>
        <Label name="in the site" />
        <Section>
          <Label name="in the section" />
        </Section>
      </Site>
    </div>
  );
}
