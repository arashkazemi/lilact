import { useState } from "react";
import {
	Button,
	Select,
	Label,
	SelectValue,
	Popover,
	ListBox,
	ListBoxItem,
	Checkbox,
	TextField,
	Input,
	NumberField,
	Group,
	Slider,
	SliderTrack,
	SliderThumb,
	ToggleButton,
} from "react-aria-components";

export const App = () => {
	const [n, s] = useState(0);
	return (
		<>
			<Button id="b" onPress={() => s(n + 1)}>
				{n}
			</Button>
			<Select>
				<Label>L</Label>
				<Button id="sb">
					<SelectValue />
				</Button>
				<Popover>
					<ListBox>
						<ListBoxItem id="x">X</ListBoxItem>
						<ListBoxItem id="y">Y</ListBoxItem>
					</ListBox>
				</Popover>
			</Select>
			<Checkbox>
				<i id="ck">c</i>
			</Checkbox>
			<NumberField defaultValue={3}>
				<Label>n</Label>
				<Group>
					<Button slot="decrement" id="d">
						-
					</Button>
					<Input />
					<Button slot="increment" id="i">
						+
					</Button>
				</Group>
			</NumberField>
		</>
	);
};

export const steps = [{ click: "#b" }, { click: "#sb" }, { key: "ArrowDown" }, { key: "Enter" }, { click: "#ck" }, { click: "#i" }];
