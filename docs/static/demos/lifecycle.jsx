import { Component } from "lilact";

class Temperature extends Component {
  state = { reads: 0 };

  // the state that depends on the props
  static getDerivedStateFromProps({ celsius }) {
    return { fahrenheit: celsius * 1.8 + 32 };
  }

  // the odd numbers are not drawn
  shouldComponentUpdate(nextProps, nextState) {
    return nextProps.celsius % 2 === 0 || nextState.reads !== this.state.reads;
  }

  componentDidMount() {
    console.log("mounted");
  }

  componentDidUpdate(previousProps) {
    if (previousProps.celsius !== this.props.celsius) {
      console.log(`updated from ${previousProps.celsius} to ${this.props.celsius}`);
    }
  }

  componentWillUnmount() {
    console.log("unmounted");
  }

  render() {
    return (
      <div className="card" onClick={() => this.setState(state => ({ reads: state.reads + 1 }))}>
        <div className="number">{this.props.celsius}°C</div>
        <p className="soft">{this.state.fahrenheit.toFixed(1)}°F, clicked {this.state.reads} times</p>
      </div>
    );
  }
}

export default class App extends Component {
  state = { celsius: 20, isVisible: true };

  render() {
    const { celsius, isVisible } = this.state;

    return (
      <div className="stack">
        <div className="row">
          <button onClick={() => this.setState({ celsius: celsius - 1 })}>−</button>
          <button onClick={() => this.setState({ celsius: celsius + 1 })}>+</button>
          <button onClick={() => this.setState({ isVisible: !isVisible })}>{isVisible ? "remove" : "add"}</button>
        </div>
        {isVisible && <Temperature celsius={celsius} />}
      </div>
    );
  }
}
