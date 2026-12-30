import { useState } from "react";
import { AgCharts } from "ag-charts-react";
import { AllCommunityModule, ModuleRegistry } from "ag-charts-community";

ModuleRegistry.registerModules([AllCommunityModule]);
export const App = () => {
	const [n, set] = useState(1);
	return <><button onClick={() => set(x => x + 1)}>more</button><AgCharts options={{ width: 300, height: 200, animation: { enabled: false }, data: [{ m: "a", v: n }, { m: "b", v: 5 }], series: [{ type: "bar", xKey: "m", yKey: "v" }] }}/></>;
};
export const steps = [{ click: "button" }];
export const wait = 1200;
