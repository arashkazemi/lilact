import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

export const App = () => {
	const p = useRef();
	const v = useVirtualizer({ count: 1000, getScrollElement: () => p.current, estimateSize: () => 20 });
	return (
		<div id="s" ref={p} style={{ height: 100, overflow: "auto" }}>
			<div style={{ height: v.getTotalSize(), position: "relative" }}>
				{v.getVirtualItems().map(i => (
					<div key={i.key} style={{ position: "absolute", top: i.start }}>
						{i.index}
					</div>
				))}
			</div>
		</div>
	);
};

export const steps = [{ scroll: "#s", to: 5000 }];
