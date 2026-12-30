import { useState } from "react";
import { Sparklines, SparklinesLine, SparklinesBars, SparklinesSpots, SparklinesReferenceLine } from "react-sparklines";
import { QRCode } from "react-qrcode-logo";

export const App = () => {
	const [d, set] = useState([5, 10, 5, 20]);
	return <><button onClick={() => set(x => [...x, x.length * 3])}>more</button><Sparklines data={d} limit={6}><SparklinesLine color="blue"/><SparklinesSpots/><SparklinesReferenceLine type="mean"/></Sparklines><Sparklines data={d}><SparklinesBars/></Sparklines><QRCode value={String(d)} size={80}/></>;
};
export const steps = [{ click: "button" }, { click: "button" }];
