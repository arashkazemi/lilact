import { useState } from "react";
import NumberFlow from "@number-flow/react";
export const App = () => {
	const [n, set] = useState(123);
	return (
		<>
			<button onClick={() => set(4567)}>go</button>
			<NumberFlow value={n} animated={false} />
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
