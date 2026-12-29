import { useState } from "react";
import YouTube from "react-youtube";
import Webcam from "react-webcam";
const Video = YouTube.default ?? YouTube;
export const App = () => {
	const [id, set] = useState("aqz-KE-bpKQ");
	return (
		<>
			<button onClick={() => set("M7lc1UVf-VE")}>other</button>
			<Video videoId={id} opts={{ width: 200, height: 100 }} />
			<Webcam audio={false} width={100} onUserMediaError={() => {}} />
		</>
	);
};
export const steps = [{ click: "button" }];
