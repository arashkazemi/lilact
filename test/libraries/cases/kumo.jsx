import { useState } from "react";
import { Badge } from "@cloudflare/kumo/components/badge";
import { Button } from "@cloudflare/kumo/components/button";
import { Dialog } from "@cloudflare/kumo/components/dialog";
import { Switch } from "@cloudflare/kumo/components/switch";
import { Tabs } from "@cloudflare/kumo/components/tabs";
export const App = () => {
	const [on, set] = useState(false);
	const [tab, setTab] = useState("a");
	return (
		<>
			<Button id="b" onClick={() => set(!on)}>
				{String(on)}
			</Button>
			<Badge>new</Badge>
			<Switch label="switch" checked={on} onCheckedChange={set} />
			<Tabs
				tabs={[
					{ value: "a", label: "A" },
					{ value: "b", label: "B" },
				]}
				value={tab}
				onValueChange={setTab}
			/>
			<p>{tab}</p>
			<Dialog.Root>
				<Dialog.Trigger
					render={x => (
						<Button {...x} id="dialog">
							dialog
						</Button>
					)}
				/>
				<Dialog>
					<Dialog.Title>title</Dialog.Title>
				</Dialog>
			</Dialog.Root>
		</>
	);
};
export const steps = [{ click: "#b" }, { click: "text=B" }, { click: "#dialog" }, { key: "Escape" }];
export const wait = 700;
