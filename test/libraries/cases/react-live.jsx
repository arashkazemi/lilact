import { useState } from "react";
import { LiveEditor, LiveError, LivePreview, LiveProvider } from "react-live";
export const App = () => {
	const [code, set] = useState("<b>one</b>");
	return (
		<>
			<button onClick={() => set("() => { const [n, set] = useState(1); return <i onClick={() => set(n + 1)}>n {n}</i>; }")}>
				component
			</button>
			<button onClick={() => set("<b")}>wrong</button>
			<LiveProvider code={code} scope={{ useState }}>
				<LiveEditor />
				<LiveError />
				<LivePreview id="live" />
			</LiveProvider>
		</>
	);
};
export const steps = [{ click: "text=component" }, { click: "#live i" }, { click: "text=wrong" }];
export const wait = 900;
