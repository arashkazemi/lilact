import { HotTable, HotColumn } from "@handsontable/react-wrapper";
import { registerAllModules } from "handsontable/registry";
import { useState } from "react";

registerAllModules();
const Bold = ({ value }) => <b>{value}!</b>;
export const App = () => {
	const [n, set] = useState(0);
	return <><button onClick={() => set(x => x + 1)}>more</button><HotTable data={[["a", 1], ["b", 2], ["c", n]]} rowHeaders colHeaders={["X", "Y"]} height={200} width={300} licenseKey="non-commercial-and-evaluation" columnSorting><HotColumn renderer={Bold}/><HotColumn/></HotTable></>;
};
export const steps = [{ click: "button" }, { send: "td" }, { clickAt: [100, 90] }, { type: "5" }, { key: "Enter" }];
export const wait = 900;
