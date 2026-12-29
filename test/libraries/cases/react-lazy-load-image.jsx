import { useState } from "react";
import { LazyLoadComponent, LazyLoadImage } from "react-lazy-load-image-component";
import Frame, { useFrame } from "react-frame-component";
import root from "react-shadow";
const Inside = () => {
	const { document: inner } = useFrame();
	return <b>{String(inner !== document)}</b>;
};
export const App = () => {
	const [n, set] = useState(0);
	return (
		<>
			<button onClick={() => set(n + 1)}>{n}</button>
			<LazyLoadImage alt="x" src="data:," width={10} height={10} />
			<LazyLoadComponent placeholder={<i>later</i>}>
				<p>shown</p>
			</LazyLoadComponent>
			<Frame title="frame" initialContent="<!DOCTYPE html><html><head></head><body><div></div></body></html>">
				<p>{n}</p>
				<Inside />
			</Frame>
			<root.div mode="open">
				<p>shadow {n}</p>
			</root.div>
		</>
	);
};
export const steps = [{ click: "button" }];
export const wait = 700;
