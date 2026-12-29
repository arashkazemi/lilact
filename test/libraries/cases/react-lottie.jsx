import { useState } from "react";
import Lottie from "react-lottie";
const Film = Lottie.default ?? Lottie;
const film = { v: "5.5.7", fr: 30, ip: 0, op: 60, w: 100, h: 100, layers: [] };
export const App = () => {
	const [paused, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!paused)}>{String(paused)}</button>
			<Film options={{ animationData: film, autoplay: false }} isPaused={paused} width={100} height={100} />
		</>
	);
};
export const steps = [{ click: "button" }];
