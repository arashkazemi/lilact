import { useState } from "react";
import { BottomSheet } from "react-spring-bottom-sheet";
import ReactCanvasConfetti from "react-canvas-confetti";
import { createHtmlPortalNode, InPortal, OutPortal } from "react-reverse-portal";
import { useStopwatch, useTimer } from "react-timer-hook";

const Counter = () => { const [n, set] = useState(0); return <button id="c" onClick={() => set(x => x + 1)}>{n}</button>; };
const Time = () => { const { totalSeconds, isRunning, pause } = useTimer({ expiryTimestamp: new Date(Date.now() + 1e7), autoStart: false }); return <i>{String(isRunning)} {totalSeconds > 0 ? "+" : "0"}</i>; };
export const App = () => {
	const [open, set] = useState(false);
	const [node] = useState(() => createHtmlPortalNode());
	return <><button id="o" onClick={() => set(!open)}>open</button><BottomSheet open={open} onDismiss={() => set(false)} header="H">inside</BottomSheet><InPortal node={node}><Counter/></InPortal>{open ? <b><OutPortal node={node}/></b> : <u><OutPortal node={node}/></u>}<Time/><ReactCanvasConfetti style={{ width: 20 }}/></>;
};
export const steps = [{ send: "#c" }, { send: "#o" }, { send: "#c" }, { key: "Escape" }];
export const wait = 1500;
