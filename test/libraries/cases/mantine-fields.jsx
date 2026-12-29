import { useState } from "react";
import {
	Autocomplete,
	Button,
	Checkbox,
	Chip,
	ColorInput,
	Fieldset,
	FileInput,
	Group,
	JsonInput,
	MantineProvider,
	MultiSelect,
	NativeSelect,
	NumberInput,
	PasswordInput,
	PillsInput,
	PinInput,
	Pill,
	Radio,
	RangeSlider,
	Rating,
	SegmentedControl,
	Select,
	Slider,
	Switch,
	TagsInput,
	TextInput,
	Textarea,
	createTheme,
} from "@mantine/core";
import { useDebouncedValue, useDisclosure, useListState, useToggle } from "@mantine/hooks";
const theme = createTheme({ primaryColor: "grape", components: { TextInput: { defaultProps: { size: "sm" } } } });
export const App = () => {
	const [name, setName] = useState("");
	const [late] = useDebouncedValue(name, 50);
	const [opened, { toggle }] = useDisclosure(false);
	const [list, { append, remove }] = useListState(["a"]);
	const [side, turn] = useToggle(["left", "right"]);
	const [kind, setKind] = useState("day");
	const [tags, setTags] = useState(["x"]);
	return (
		<MantineProvider theme={theme} env="test">
			<TextInput
				id="name"
				label="Name"
				description="yours"
				error={name.length > 3 && "too long"}
				value={name}
				onChange={event => setName(event.currentTarget.value)}
				rightSection={late}
			/>
			<PasswordInput id="pass" label="Pass" />
			<Textarea id="area" autosize minRows={2} />
			<NumberInput id="number" defaultValue={3} min={0} max={4} prefix="$" />
			<Select
				id="select"
				label="Pick"
				searchable
				clearable
				data={[
					{ group: "warm", items: ["red", "orange"] },
					{ group: "cold", items: ["blue"] },
				]}
			/>
			<MultiSelect id="multi" data={["one", "two", "three"]} hidePickedOptions />
			<TagsInput id="tags" value={tags} onChange={setTags} data={["y"]} />
			<Autocomplete id="auto" data={["apple", "pear"]} />
			<NativeSelect id="native" data={["1", "2"]} />
			<ColorInput id="color" defaultValue="#ff0000" />
			<FileInput id="file" placeholder="file" />
			<JsonInput id="json" formatOnBlur validationError="wrong" />
			<PinInput length={3} id="pin" />
			<Checkbox id="check" label="check" indeterminate={opened} />
			<Checkbox.Group defaultValue={["r"]}>
				<Group>
					<Checkbox value="r" label="r" />
					<Checkbox id="group-s" value="s" label="s" />
				</Group>
			</Checkbox.Group>
			<Radio.Group name="size" defaultValue="m">
				<Radio value="m" label="m" />
				<Radio id="size-l" value="l" label="l" />
			</Radio.Group>
			<Switch id="switch" checked={opened} onChange={toggle} onLabel="on" />
			<Chip.Group multiple defaultValue={["1"]}>
				<Chip value="1">c1</Chip>
				<Chip value="2">c2</Chip>
			</Chip.Group>
			<SegmentedControl value={kind} onChange={setKind} data={["day", "week"]} />
			<Slider aria-label="s" defaultValue={20} marks={[{ value: 50, label: "half" }]} />
			<RangeSlider defaultValue={[20, 60]} />
			<Rating defaultValue={2} />
			<Fieldset legend="list" disabled={list.length > 2}>
				{list.map((x, i) => (
					<Pill key={i} withRemoveButton onRemove={() => remove(i)}>
						{x}
					</Pill>
				))}
				<Button id="add" onClick={() => append("b" + list.length)}>
					add
				</Button>
			</Fieldset>
			<PillsInput>
				<PillsInput.Field placeholder="field" />
			</PillsInput>
			<Button id="side" loading={false} leftSection="<" onClick={() => turn()}>
				{side}
			</Button>
		</MantineProvider>
	);
};
export const steps = [
	{ fill: "#name", text: "abcd" },
	{ fill: "#area", text: "a\nb\nc" },
	{ click: "#number" },
	{ key: "ArrowUp" },
	{ key: "ArrowUp" },
	{ click: "#select" },
	{ type: "bl" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#multi" },
	{ click: "[role=option]:has-text('two')" },
	{ key: "Escape" },
	{ click: "#tags" },
	{ type: "own" },
	{ key: "Enter" },
	{ fill: "#json", text: '{"a":1}' },
	{ key: "Tab" },
	{ click: "#check" },
	{ click: "#group-s" },
	{ click: "#size-l" },
	{ send: "#switch" },
	{ click: "text=c2" },
	{ click: "text=week" },
	{ focus: "[role=slider]" },
	{ key: "ArrowRight" },
	{ click: "#add" },
	{ click: "#add" },
	{ click: "#side" },
];
