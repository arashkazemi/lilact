import { useState } from "react";
import { Confetti as Pieces } from "@neoconfetti/react";
import Confetti from "react-confetti";
export const App = () => {
	const [on, set] = useState(false);
	return (
		<>
			<button onClick={() => set(!on)}>go</button>
			<Confetti run={false} width={100} height={100} />
			{on && <Confetti numberOfPieces={0} width={50} height={50} />}
			{on && <Pieces particleCount={0} />}
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
