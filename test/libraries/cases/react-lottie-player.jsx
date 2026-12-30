import { useState } from "react";
import Lottie from "react-lottie-player";
import Masonry from "react-masonry-css";

const data = { v: "5.7.4", fr: 30, ip: 0, op: 60, w: 100, h: 100, layers: [{ ddd: 0, ind: 1, ty: 4, nm: "a", sr: 1, ks: { o: { a: 0, k: 100 }, r: { a: 0, k: 0 }, p: { a: 0, k: [50, 50] }, a: { a: 0, k: [0, 0] }, s: { a: 0, k: [100, 100] } }, shapes: [{ ty: "rc", d: 1, s: { a: 0, k: [40, 40] }, p: { a: 0, k: [0, 0] }, r: { a: 0, k: 0 } }, { ty: "fl", c: { a: 0, k: [1, 0, 0, 1] }, o: { a: 0, k: 100 } }], ip: 0, op: 60, st: 0 }] };
export const App = () => {
	const [n, set] = useState(1);
	return <><button onClick={() => set(x => x + 1)}>more</button><Lottie animationData={data} play={false} goTo={n * 5} style={{ width: 80, height: 80 }}/><Masonry breakpointCols={{ default: 3, 700: 2 }} className="m" columnClassName="c">{Array.from({ length: n * 2 }, (_, i) => <p key={i}>{i}</p>)}</Masonry></>;
};
export const steps = [{ click: "button" }, { click: "button" }];
