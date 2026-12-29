import { useState } from "react";
import Lightbox from "yet-another-react-lightbox";
const slides = ["red", "blue"].map(x => ({
	src:
		"data:image/svg+xml," +
		encodeURIComponent(
			`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"><rect width="300" height="200" fill="${x}"/></svg>`,
		),
}));
export const App = () => {
	const [open, set] = useState(false);
	return (
		<>
			<button id="open" onClick={() => set(true)}>
				open
			</button>
			<Lightbox open={open} close={() => set(false)} slides={slides} />
		</>
	);
};
export const steps = [{ click: "#open" }, { key: "ArrowRight" }, { key: "Escape" }];
export const wait = 1200;
