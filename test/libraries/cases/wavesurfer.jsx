import { useRef, useState } from "react";
import { useWavesurfer } from "@wavesurfer/react";
import WavesurferPlayer from "@wavesurfer/react";

const peaks = [[0, 0.5, 1, 0.3, 0.8, 0.1]];
export const App = () => {
	const ref = useRef(null);
	const [ready, set] = useState(0);
	const { isReady, isPlaying } = useWavesurfer({ container: ref, height: 40, peaks, duration: 3 });
	return <><div ref={ref} style={{ width: 200 }}/><i>{String(isReady)} {String(isPlaying)}</i><WavesurferPlayer height={30} peaks={peaks} duration={2} onReady={() => set(x => x + 1)}/><b>{ready}</b></>;
};
export const steps = [];
