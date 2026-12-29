import { useState } from "react";
import { useCombobox } from "downshift";

const all = ["apple", "banana", "cherry"];
export const App = () => {
	const [items, s] = useState(all);
	const c = useCombobox({ items, id: "c", onInputValueChange: ({ inputValue }) => s(all.filter(x => x.includes(inputValue))) });
	return (
		<div>
			<input {...c.getInputProps()} />
			<ul {...c.getMenuProps()}>
				{c.isOpen &&
					items.map((x, i) => (
						<li key={x} {...c.getItemProps({ item: x, index: i })} data-h={c.highlightedIndex === i}>
							{x}
						</li>
					))}
			</ul>
			<p>{c.selectedItem}</p>
		</div>
	);
};

export const steps = [{ click: "input" }, { type: "an" }, { key: "ArrowDown" }, { key: "Enter" }, { key: "Escape" }];
