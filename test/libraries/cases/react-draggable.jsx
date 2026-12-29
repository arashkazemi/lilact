import { useRef } from "react";
import D from "react-draggable";

export const App = () => {
	const ref = useRef();
	return (
		<D nodeRef={ref}>
			<div id="d" ref={ref} style={{ width: 50, height: 50 }}>
				d
			</div>
		</D>
	);
};

export const steps = [
	{
		drag: [
			[20, 20],
			[80, 60],
		],
	},
];
