import { useState } from "react";
import { ReactLenis, useLenis } from "lenis/react";
const Show = () => {
	const [y, set] = useState(0);
	const lenis = useLenis(({ scroll }) => set(Math.round(scroll)));
	return (
		<>
			<button style={{ position: "fixed" }} onClick={() => lenis.scrollTo(300, { immediate: true })}>
				{y}
			</button>
		</>
	);
};
export const App = () => (
	<ReactLenis root>
		<Show />
		<div style={{ height: 3000 }} />
	</ReactLenis>
);
export const steps = [{ click: "button" }];
