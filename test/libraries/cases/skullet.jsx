import { useState } from "react";
import { Skeleton } from "skullet/react";
import * as Spinners from "react-loader-spinner";

export const App = () => {
	const [on, set] = useState(true);
	return <><button onClick={() => set(!on)}>switch</button><Skeleton loading={on}><p>text {String(on)}</p></Skeleton><Spinners.Oval visible={on} height={30} width={30}/><Spinners.ThreeDots visible height={30}/><Spinners.Bars/><Spinners.RotatingLines/></>;
};
export const steps = [{ click: "button" }, { click: "button" }];
