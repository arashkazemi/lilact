import { useState } from "react";
import LoadingBar from "react-top-loading-bar";
import Balancer from "react-wrap-balancer";
import { TypeAnimation } from "react-type-animation";
import Barcode from "react-barcode";
import Measure from "react-measure";
export const App = () => {
	const [n, set] = useState(0);
	const [width, setWidth] = useState(0);
	return (
		<>
			<button onClick={() => set(60)}>go</button>
			<LoadingBar progress={n} color="red" loaderSpeed={0} />
			<p style={{ width: 200 }}>
				<Balancer>a text of some words that is balanced</Balancer>
			</p>
			<TypeAnimation sequence={["typed"]} speed={99} cursor={false} />
			<Barcode value={n ? "react" : "lilact"} />
			<Measure bounds onResize={x => setWidth(x.bounds.width)}>
				{({ measureRef }) => (
					<div ref={measureRef} style={{ width: 120 }}>
						{width}
					</div>
				)}
			</Measure>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 900;
