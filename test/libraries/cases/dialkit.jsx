import { DialRoot, useDialKit } from "dialkit";

const Box = () => {
	const p = useDialKit("Box", { size: [40, 10, 100], round: true, color: "#c4b0f0", text: "hi", shadow: { x: 2, y: [4, 0, 20] } });
	return <div id="box" style={{ width: p.size, borderRadius: p.round ? 9 : 0, background: p.color }}>{p.text} {p.shadow.x}/{p.shadow.y}</div>;
};
export const App = () => <><Box/><DialRoot position="top-right" defaultOpen/></>;
export const steps = [{ click: ".dialkit-toggle, [class*=dialkit-segmented] button, [class*=toggle] button" }];
export const wait = 900;
