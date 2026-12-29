import { button, folder, useControls } from "leva";
export const App = () => {
	const [{ x, on, color, mode }, set] = useControls(() => ({
		x: { value: 1, min: 0, max: 5 },
		on: true,
		more: folder({ color: "#ff0000", mode: { options: ["a", "b"] } }),
		reset: button(() => {}),
	}));
	return (
		<p>
			{x} {String(on)} {color} {mode}
			<button id="set" onClick={() => set({ x: 3, on: false })}>
				set
			</button>
		</p>
	);
};
export const steps = [{ click: "#set" }];
export const wait = 700;
