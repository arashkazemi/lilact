import { useState } from "react";
import {
	Checkbox,
	CommandBar,
	DefaultButton,
	DetailsList,
	Dialog,
	Dropdown,
	Panel,
	Pivot,
	PivotItem,
	PrimaryButton,
	TextField,
	Toggle,
} from "@fluentui/react";
export const App = () => {
	const [open, set] = useState("");
	const [text, setText] = useState("");
	return (
		<>
			<TextField id="text" label="name" value={text} onChange={(_event, x) => setText(x)} />
			<PrimaryButton id="dialog" onClick={() => set("dialog")}>
				dialog
			</PrimaryButton>
			<DefaultButton id="panel" onClick={() => set("panel")}>
				panel
			</DefaultButton>
			<Checkbox label="check" />
			<Toggle id="toggle" label="toggle" />
			<Dropdown
				id="drop"
				options={[
					{ key: "a", text: "A" },
					{ key: "b", text: "B" },
				]}
			/>
			<Pivot>
				<PivotItem headerText="one">first</PivotItem>
				<PivotItem headerText="two">second</PivotItem>
			</Pivot>
			<DetailsList items={[{ key: 1, name: "Ann" }]} columns={[{ key: "n", name: "Name", fieldName: "name", minWidth: 50 }]} />
			<CommandBar items={[{ key: "new", text: "New" }]} />
			<Dialog hidden={open !== "dialog"} onDismiss={() => set("")} dialogContentProps={{ title: "title" }} />
			<Panel isOpen={open === "panel"} onDismiss={() => set("")} headerText="panel title" />
		</>
	);
};
export const steps = [
	{ fill: "#text", text: "abc" },
	{ click: "text=check" },
	{ click: "#toggle" },
	{ click: "#drop" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "text=two" },
	{ click: "#dialog" },
	{ key: "Escape" },
	{ click: "#panel" },
	{ key: "Escape" },
];
export const wait = 900;
