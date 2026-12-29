import { useState } from "react";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
export const App = () => {
	const ref = useRef(null);
	const [n, set] = useState(0);
	const print = useReactToPrint({
		contentRef: ref,
		documentTitle: "page",
		print: async () => {
			set(x => x + 1);
		},
	});
	return (
		<>
			<button onClick={() => print()}>print</button>
			<div ref={ref}>content {n}</div>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
