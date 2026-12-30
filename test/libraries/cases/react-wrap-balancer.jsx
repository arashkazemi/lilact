import { useState } from "react";
import Balancer, { Provider } from "react-wrap-balancer";

const long = "The quick brown fox jumps over the lazy dog, and nobody knows why it does that";

export const App = () => {
	const [n, set] = useState(0);
	return (
		<Provider>
			<button id="a" onClick={() => set(n + 1)}>next</button>
			<h1 style={{ width: 300 + n * 60 }}>
				<Balancer ratio={n === 2 ? 0.5 : 1} preferNative={false}>
					{n === 3 ? <><b>{long}</b> again</> : long.slice(0, 40 + n * 20)}
				</Balancer>
			</h1>
			<p style={{ width: 200 }}><Balancer as="em" className="x" preferNative>{long}</Balancer></p>
			{n < 4 && <h2 style={{ width: 250 }}><Balancer preferNative={false} id="own">{long}</Balancer></h2>}
		</Provider>
	);
};
export const steps = [{ click: "#a" }, { click: "#a" }, { click: "#a" }, { click: "#a" }];
