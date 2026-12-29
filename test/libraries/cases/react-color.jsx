import { useState } from "react";
import { SketchPicker } from "react-color";

export const App = () => {
	const [c, s] = useState("#ff0000");
	return (
		<>
			<SketchPicker color={c} onChange={x => s(x.hex)} />
			<p>{c}</p>
		</>
	);
};

export const steps = [{ click: "[title='#4A90E2']" }];
