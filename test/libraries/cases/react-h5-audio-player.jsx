import AudioPlayer from "react-h5-audio-player";
import { Cropper } from "react-advanced-cropper";
import { useState } from "react";

const picture = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='100'><rect width='200' height='100' fill='red'/></svg>";
export const App = () => {
	const [c, set] = useState();
	return <><AudioPlayer src="data:audio/wav;base64," showSkipControls customAdditionalControls={[]} header="H"/><div style={{ width: 300, height: 200 }}><Cropper src={picture} onChange={x => set(x.getCoordinates())} transitions={false}/></div><pre>{JSON.stringify(c)}</pre></>;
};
export const steps = [{ click: ".rhap_volume-button" }];
export const wait = 900;
