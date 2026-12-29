import { useState } from "react";
import { Command } from "cmdk";

export const App = () => {
	const [v, s] = useState("");
	return (
		<Command label="m">
			<Command.Input id="i" />
			<Command.List>
				<Command.Empty>none</Command.Empty>
				{["apple", "banana", "cherry"].map(x => (
					<Command.Item key={x} onSelect={s}>
						{x}
					</Command.Item>
				))}
			</Command.List>
			<p>{v}</p>
		</Command>
	);
};

export const steps = [
	{ fill: "[cmdk-input]", text: "an" },
	{ key: "Enter" },
	{ fill: "[cmdk-input]", text: "zz" },
	{ fill: "[cmdk-input]", text: "" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
];
