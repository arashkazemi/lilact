import { useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import QRCode from "react-qr-code";
export const App = () => {
	const [text, set] = useState("lilact");
	return (
		<>
			<input value={text} onChange={event => set(event.target.value)} />
			<QRCodeSVG value={text} title="code" />
			<QRCodeCanvas value={text} />
			<QRCode value={text} />
		</>
	);
};
export const steps = [{ fill: "input", text: "react" }];
