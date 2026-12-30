import { useState } from "react";
import { MeshGradient, DotGrid, Waves } from "@paper-design/shaders-react";

export const App = () => {
	const [n, set] = useState(2);
	return <>
		<button onClick={() => set(x => x + 1)}>more</button>
		<MeshGradient colors={["#fff", "#c4b0f0", "#000"].slice(0, n)} speed={0} style={{ width: 80, height: 60 }}/>
		<DotGrid size={n} gapX={10} gapY={10} style={{ width: 80, height: 60 }}/>
		{n > 2 && <Waves style={{ width: 80, height: 60 }}/>}
	</>;
};
export const steps = [{ click: "button" }, { click: "button" }];
