import Floater from "react-floater";
import { usePopperTooltip } from "react-popper-tooltip";
const Tip = () => {
	const { getTooltipProps, setTooltipRef, setTriggerRef, visible } = usePopperTooltip({ trigger: "click" });
	return (
		<>
			<button id="tip" ref={setTriggerRef}>
				tip
			</button>
			{visible && (
				<div ref={setTooltipRef} {...getTooltipProps()}>
					tooltip
				</div>
			)}
		</>
	);
};
export const App = () => (
	<div style={{ padding: 150 }}>
		<Floater content="floating" event="click">
			<button id="float">float</button>
		</Floater>
		<Tip />
	</div>
);
export const steps = [{ click: "text=float" }, { send: "text=float" }, { send: "#tip" }];
export const wait = 900;
