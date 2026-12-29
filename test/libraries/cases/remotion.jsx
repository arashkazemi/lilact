import { useState } from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Player } from "@remotion/player";
const Film = ({ text }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	return (
		<AbsoluteFill>
			<p style={{ opacity: interpolate(frame, [0, 30], [0, 1]) }}>
				{text} {frame} {fps}
			</p>
			<Sequence from={10}>
				<b>later</b>
			</Sequence>
		</AbsoluteFill>
	);
};
export const App = () => {
	const [text, set] = useState("a");
	return (
		<>
			<button id="b" onClick={() => set("b")}>
				b
			</button>
			<Player
				component={Film}
				inputProps={{ text }}
				durationInFrames={60}
				fps={30}
				compositionWidth={200}
				compositionHeight={100}
				initialFrame={20}
				controls
			/>
		</>
	);
};
export const steps = [{ click: "#b" }];
