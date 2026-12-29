import { useState } from "react";
import {
	Alert,
	Autocomplete,
	Button,
	ButtonGroup,
	Checkbox,
	Chip,
	FormControl,
	FormControlLabel,
	FormGroup,
	FormHelperText,
	FormLabel,
	InputAdornment,
	InputLabel,
	MenuItem,
	NativeSelect,
	OutlinedInput,
	Radio,
	RadioGroup,
	Rating,
	Select,
	Slider,
	Switch,
	TextField,
	ToggleButton,
	ToggleButtonGroup,
} from "@mui/material";
const fruits = ["Apple", "Apricot", "Banana", "Pear"].map(name => ({ name, kind: name[0] }));
export const App = () => {
	const [form, setForm] = useState({
		name: "",
		size: "m",
		tags: [],
		fruit: null,
		many: [],
		stars: 2,
		view: "list",
		range: [20, 60],
		news: true,
	});
	const put = x => setForm(old => ({ ...old, ...x }));
	return (
		<form
			onSubmit={event => {
				event.preventDefault();
				put({ sent: [...new FormData(event.target).keys()].join() });
			}}
		>
			<TextField
				id="name"
				name="name"
				label="Name"
				required
				value={form.name}
				onChange={event => put({ name: event.target.value })}
				error={form.name.length > 3}
				helperText={form.name.length > 3 ? "too long" : "short"}
				slotProps={{ input: { endAdornment: <InputAdornment position="end">kg</InputAdornment> } }}
			/>
			<TextField id="notes" label="Notes" multiline minRows={2} variant="filled" />
			<TextField select label="Kind" id="kind" defaultValue="a">
				<MenuItem value="a">A</MenuItem>
				<MenuItem value="b">B</MenuItem>
			</TextField>
			<FormControl>
				<FormLabel id="size-label">Size</FormLabel>
				<RadioGroup row aria-labelledby="size-label" value={form.size} onChange={event => put({ size: event.target.value })}>
					{["s", "m", "l"].map(x => (
						<FormControlLabel key={x} value={x} control={<Radio id={"size-" + x} />} label={x} />
					))}
				</RadioGroup>
			</FormControl>
			<FormControl>
				<InputLabel id="tags-label">Tags</InputLabel>
				<Select
					id="tags"
					labelId="tags-label"
					multiple
					value={form.tags}
					onChange={event => put({ tags: event.target.value })}
					input={<OutlinedInput label="Tags" />}
					renderValue={x => x.map(y => <Chip key={y} label={y} />)}
				>
					{["new", "old", "hot"].map(x => (
						<MenuItem key={x} value={x}>
							<Checkbox checked={form.tags.includes(x)} />
							{x}
						</MenuItem>
					))}
				</Select>
				<FormHelperText>some</FormHelperText>
			</FormControl>
			<Autocomplete
				id="fruit"
				options={fruits}
				groupBy={x => x.kind}
				getOptionLabel={x => x.name}
				value={form.fruit}
				onChange={(_event, fruit) => put({ fruit })}
				renderInput={props => <TextField {...props} label="Fruit" />}
			/>
			<Autocomplete
				id="many"
				multiple
				freeSolo
				options={["one", "two", "three"]}
				value={form.many}
				onChange={(_event, many) => put({ many })}
				renderInput={props => <TextField {...props} label="Many" />}
			/>
			<Rating name="stars" value={form.stars} onChange={(_event, stars) => put({ stars })} />
			<Slider
				aria-label="range"
				value={form.range}
				onChange={(_event, range) => put({ range })}
				marks={[{ value: 50, label: "half" }]}
				valueLabelDisplay="auto"
			/>
			<ToggleButtonGroup exclusive value={form.view} onChange={(_event, view) => put({ view })}>
				<ToggleButton value="list">list</ToggleButton>
				<ToggleButton value="grid">grid</ToggleButton>
			</ToggleButtonGroup>
			<FormGroup>
				<FormControlLabel
					control={<Switch id="news" name="news" checked={form.news} onChange={event => put({ news: event.target.checked })} />}
					label="news"
				/>
			</FormGroup>
			<NativeSelect id="native" defaultValue="2">
				<option value="1">1</option>
				<option value="2">2</option>
			</NativeSelect>
			<ButtonGroup variant="contained">
				<Button type="submit" id="send">
					send
				</Button>
				<Button type="reset">reset</Button>
				<Button loading>wait</Button>
			</ButtonGroup>
			<Alert severity="info">{JSON.stringify(form)}</Alert>
		</form>
	);
};
export const steps = [
	{ fill: "#name", text: "abcd" },
	{ fill: "#notes", text: "a\nb\nc" },
	{ click: "#kind" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#size-l" },
	{ click: "#tags" },
	{ click: "li:has-text('new')" },
	{ click: "li:has-text('hot')" },
	{ key: "Escape" },
	{ click: "#fruit" },
	{ type: "ap" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ click: "#many" },
	{ type: "own" },
	{ key: "Enter" },
	{ key: "ArrowDown" },
	{ key: "ArrowDown" },
	{ key: "Enter" },
	{ key: "Backspace" },
	{ send: "input[name=stars][value='4']" },
	{ focus: "input[type=range]" },
	{ key: "ArrowRight" },
	{ click: "text=grid" },
	{ click: "#news" },
	{ select: "#native", value: "1" },
	{ click: "#send" },
];
