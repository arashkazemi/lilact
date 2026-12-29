import { useState } from "react";
import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";
export const App = () => {
	const [theme, set] = useState("light");
	return (
		<>
			<button onClick={() => set("dark")}>{theme}</button>
			<Picker data={data} theme={theme} />
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
