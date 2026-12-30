import { Workbook } from "@fortune-sheet/react";

export const App = () => <div style={{ width: 800, height: 400 }}><Workbook data={[{ name: "Sheet1", id: "s1", row: 10, column: 6, celldata: [{ r: 0, c: 0, v: { v: 3, m: "3" } }, { r: 1, c: 0, v: { v: 4, m: "4" } }], order: 0, status: 1 }, { name: "Two", id: "s2", row: 5, column: 5, order: 1 }]}/></div>;
export const steps = [{ clickAt: [150, 150] }, { type: "12" }, { key: "Enter" }];
export const wait = 900;
