import { useState } from "react";
import { Button, Dialog, Popover, Menu, MenuItem, Switch, BlueprintProvider, NumericInput } from "@blueprintjs/core";

export const App = () => {
	const [o, s] = useState(false);
	return (
		<BlueprintProvider>
			<Button id="b" onClick={() => s(true)}>
				o
			</Button>
			<Dialog isOpen={o} title="t" onClose={() => s(false)} transitionDuration={0}>
				body
			</Dialog>
			<Popover
				content={
					<Menu>
						<MenuItem text="i" />
					</Menu>
				}
			>
				<Button id="p">p</Button>
			</Popover>
			<Switch label="s" />
			<NumericInput defaultValue={2} />
		</BlueprintProvider>
	);
};

export const steps = [{ click: "#p" }, { key: "Escape" }, { click: "#b" }, { key: "Escape" }];
