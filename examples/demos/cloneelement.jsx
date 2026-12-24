import React, { useState } from "lilact";

// Gives the name and the state to the options, so they don't have to be repeated.
function RadioGroup({ value, onChange, children }) {
  return (
    <div className="row" role="radiogroup">
      {React.Children.map(children, child =>
        React.cloneElement(child, {
          key: child.props.value,
          isSelected: child.props.value === value,
          onSelect: () => onChange(child.props.value),
        })
      )}
    </div>
  );
}

function Option({ value, isSelected, onSelect, children }) {
  return (
    <button role="radio" aria-checked={isSelected} className={isSelected ? "primary" : ""} onClick={onSelect}>
      {children ?? value}
    </button>
  );
}

export default function App() {
  const [size, setSize] = useState("medium");

  return (
    <div className="stack">
      <RadioGroup value={size} onChange={setSize}>
        <Option value="small" />
        <Option value="medium" />
        <Option value="large">as large as possible</Option>
      </RadioGroup>
      <p className="soft">The size is {size}.</p>
    </div>
  );
}
