import { useState } from "react";
import { Joyride } from "react-joyride";
export const App = () => {
	const [run, set] = useState(false);
	const [status, setStatus] = useState("");
	return (
		<>
			<button id="go" onClick={() => set(true)}>
				go
			</button>
			<p id="a">one</p>
			<p id="b">two</p>
			<i>{status}</i>
			<Joyride
				run={run}
				continuous
				steps={[
					{ target: "#a", content: "first", disableBeacon: true, skipBeacon: true },
					{ target: "#b", content: "second" },
				]}
				onEvent={x => setStatus(x.status)}
			/>
		</>
	);
};
export const steps = [{ click: "#go" }, { send: "[data-action=primary]" }, { send: "[data-action=primary]" }];
export const wait = 1500;
