import { useState } from "react";
import { SplitPane, Pane } from "react-split-pane";
import Split from "react-split";
import ScrollBar from "react-perfect-scrollbar";
import { Scrollbars } from "react-custom-scrollbars-2";

export const App = () => {
	const [n, set] = useState(1);
	return <><div style={{ width: 400, height: 100, position: "relative" }}><SplitPane direction="horizontal"><Pane minSize="50px" defaultSize="100px">left</Pane><Pane>right</Pane></SplitPane></div>
		<Split sizes={[25, 75]} minSize={20} style={{ display: "flex", width: 400 }}><p>a</p><p>b{n}</p></Split>
		<div style={{ height: 50, width: 100 }}><ScrollBar onScrollY={() => set(2)}><div style={{ height: 300 }}>long</div></ScrollBar></div>
		<Scrollbars style={{ width: 100, height: 50 }}><div id="in" style={{ height: 300 }}>long</div></Scrollbars></>;
};
export const steps = [{ drag: [[100, 50], [180, 50]] }, { drag: [[104, 118], [200, 118]] }, { scroll: ".scrollbar-container", to: 40 }];
