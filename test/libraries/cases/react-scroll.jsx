import { useState } from "react";
import { Element, Link, animateScroll, scroller } from "react-scroll";
export const App = () => {
	const [active, set] = useState("");
	return (
		<>
			<nav style={{ position: "fixed" }}>
				<Link to="b" spy smooth={false} onSetActive={set} id="link">
					b
				</Link>
				<button onClick={() => scroller.scrollTo("a", { duration: 0 })}>{active}.</button>
			</nav>
			<Element name="a">
				<div style={{ height: 900 }}>a</div>
			</Element>
			<Element name="b">
				<div style={{ height: 900 }}>b</div>
			</Element>
		</>
	);
};
export const steps = [{ click: "#link" }, { click: "button" }];
export const wait = 700;
