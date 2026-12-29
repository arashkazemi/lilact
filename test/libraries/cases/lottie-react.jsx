import { useState } from "react";
import { Lottie } from "lottie-react";
const film = {
	v: "5.5.7",
	fr: 30,
	ip: 0,
	op: 60,
	w: 100,
	h: 100,
	layers: [
		{
			ty: 4,
			ip: 0,
			op: 60,
			st: 0,
			ks: { o: { k: 100 }, r: { k: 0 }, p: { k: [50, 50, 0] }, a: { k: [0, 0, 0] }, s: { k: [100, 100, 100] } },
			shapes: [
				{
					ty: "gr",
					it: [
						{ ty: "rc", s: { k: [40, 40] }, p: { k: [0, 0] }, r: { k: 0 } },
						{ ty: "fl", c: { k: [1, 0, 0, 1] }, o: { k: 100 } },
						{ ty: "tr", p: { k: [0, 0] }, a: { k: [0, 0] }, s: { k: [100, 100] }, r: { k: 0 }, o: { k: 100 } },
					],
				},
			],
		},
	],
};
export const App = () => {
	const [on, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!on)}>toggle</button>
			{on && <Lottie animationData={film} autoplay={false} loop={false} style={{ width: 100 }} />}
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
