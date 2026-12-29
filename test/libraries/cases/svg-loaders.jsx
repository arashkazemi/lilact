import { useState } from "react";
import InlineSVG from "react-inlinesvg";
import { ReactSVG } from "react-svg";
const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><title>old</title><circle r="4"/></svg>';
export const App = () => {
	const [title, set] = useState("one");
	return (
		<>
			<button onClick={() => set("two")}>two</button>
			<InlineSVG src={svg} title={title} />
			<InlineSVG src="/none.svg" loader={<i>wait</i>}>
				<b>failed</b>
			</InlineSVG>
			<ReactSVG src={"data:image/svg+xml," + encodeURIComponent(svg)} fallback={() => <u>fallback</u>} />
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
