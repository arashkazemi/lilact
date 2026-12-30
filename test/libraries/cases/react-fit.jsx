import { useState } from "react";
import Fit from "react-fit";
import { Popover, ArrowContainer } from "react-tiny-popover";
import { TextMorph } from "torph/react";
import TetherComponent from "react-tether";

export const App = () => {
	const [open, set] = useState(false);
	return <div>
		<button onClick={() => set(!open)}>switch</button>
		<div style={{ position: "relative", height: 40 }}>{open && <Fit><div style={{ position: "absolute" }}>fits</div></Fit>}</div>
		<Popover isOpen={open} positions={["bottom", "top"]} padding={4} onClickOutside={() => set(false)} content={({ position, childRect, popoverRect }) => <ArrowContainer position={position} childRect={childRect} popoverRect={popoverRect} arrowSize={5} arrowColor="red"><div>pop {position}</div></ArrowContainer>}><b>target</b></Popover>
		<TetherComponent attachment="top left" renderTarget={ref => <i ref={ref}>tether</i>} renderElement={ref => open && <p ref={ref}>tied</p>}/>
		<TextMorph>{open ? "open" : "closed"}</TextMorph>
	</div>;
};
export const steps = [{ click: "button" }, { click: "button" }, { click: "button" }, { clickAt: [500, 500] }];
export const wait = 900;
