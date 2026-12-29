import { useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { useDebounce } from "use-debounce";
import { useToggle, useWindowSize, useMeasure } from "react-use";
import { useInView } from "react-intersection-observer";
import TA from "react-textarea-autosize";

export const App = () => {
	const [n, s] = useState(0);
	useHotkeys("k", () => s(x => x + 1));
	const [d] = useDebounce(n, 50);
	const [t, g] = useToggle(false);
	const { width } = useWindowSize();
	const { ref, inView } = useInView();
	const [v, sv] = useState("");
	return (
		<>
			<p ref={ref}>
				{n},{d},{String(t)},{width},{String(inView)}
			</p>
			<button onClick={() => g()}>t</button>
			<TA value={v} onChange={e => sv(e.target.value)} />
		</>
	);
};

export const steps = [{ click: "button" }, { key: "k" }, { fill: "textarea", text: "a\nb\nc\nd" }];
