import { useState } from "react";
import { DotLottieReact } from "@lottiefiles/dotlottie-react";
export const App = () => {
	const [on, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!on)}>toggle</button>
			{on && <DotLottieReact src="/none.lottie" style={{ width: 100, height: 100 }} />}
		</>
	);
};
export const steps = [{ click: "button" }];
