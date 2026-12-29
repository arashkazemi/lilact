import { useState } from "react";
import { Manager, Popper, Reference, usePopper } from "react-popper";
const Hook = () => {
	const [a, setA] = useState(null);
	const [b, setB] = useState(null);
	const { styles, attributes } = usePopper(a, b, { placement: "right" });
	return (
		<>
			<b ref={setA}>anchor</b>
			<i ref={setB} style={styles.popper} {...attributes.popper}>
				popper
			</i>
		</>
	);
};
export const App = () => {
	const [place, set] = useState("bottom");
	return (
		<Manager>
			<Reference>
				{({ ref }) => (
					<button ref={ref} style={{ margin: 80 }} onClick={() => set("top")}>
						{place}
					</button>
				)}
			</Reference>
			<Popper placement={place}>
				{({ ref, style, placement }) => (
					<div ref={ref} style={style} data-placement={placement}>
						popper
					</div>
				)}
			</Popper>
			<Hook />
		</Manager>
	);
};
export const steps = [{ click: "button" }];
