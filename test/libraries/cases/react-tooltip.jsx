import { Tooltip } from "react-tooltip";

export const App = () => (
	<>
		<a data-tooltip-id="t" data-tooltip-content="Hi" id="a">
			x
		</a>
		<Tooltip id="t" />
	</>
);

export const steps = [{ hover: "#a" }, { moveTo: [500, 500] }];
