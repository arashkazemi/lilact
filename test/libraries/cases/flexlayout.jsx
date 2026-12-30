import { useState } from "react";
import { Layout, Model, Actions } from "flexlayout-react";

const model = Model.fromJson({ global: {}, borders: [], layout: { type: "row", children: [{ type: "tabset", children: [{ type: "tab", id: "a", name: "A", component: "x" }, { type: "tab", id: "b", name: "B", component: "x" }] }, { type: "tabset", children: [{ type: "tab", id: "c", name: "C", component: "x" }] }] } });
const Panel = ({ id }) => { const [n, set] = useState(0); return <button id={`p${id}`} onClick={() => set(x => x + 1)}>{id} {n}</button>; };
export const App = () => <div style={{ position: "relative", width: 700, height: 300 }}><Layout model={model} factory={x => <Panel id={x.getId()}/>}/></div>;
export const steps = [{ click: "[role=tab] >> nth=1" }, { click: "[role=tab] >> nth=0" }];
