import { useState } from "react";
import { StickToBottom, useStickToBottomContext } from "use-stick-to-bottom";
const Down = () => {
	const { isAtBottom, scrollToBottom } = useStickToBottomContext();
	return (
		<button id="down" onClick={() => scrollToBottom("instant")}>
			{String(isAtBottom)}
		</button>
	);
};
export const App = () => {
	const [n, set] = useState(30);
	return (
		<>
			<button id="add" onClick={() => set(n + 5)}>
				add
			</button>
			<StickToBottom style={{ height: 200, position: "relative" }} resize="instant" initial="instant">
				<StickToBottom.Content>
					{Array.from({ length: n }, (_, i) => (
						<p key={i}>{i}</p>
					))}
				</StickToBottom.Content>
				<Down />
			</StickToBottom>
		</>
	);
};
export const steps = [{ click: "#add" }, { click: "#down" }];
export const wait = 900;
