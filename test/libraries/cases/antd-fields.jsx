import { useState } from "react";
import {
	AutoComplete,
	Button,
	Cascader,
	Checkbox,
	ColorPicker,
	ConfigProvider,
	DatePicker,
	Form,
	Input,
	InputNumber,
	Mentions,
	Radio,
	Rate,
	Segmented,
	Select,
	Slider,
	Switch,
	TimePicker,
	TreeSelect,
	Upload,
	Flex,
	Space,
} from "antd";
import dayjs from "dayjs";
const options = [
	{
		value: "ch",
		label: "Swiss",
		children: [
			{ value: "zh", label: "Zurich" },
			{ value: "be", label: "Bern" },
		],
	},
	{ value: "ir", label: "Iran", children: [{ value: "th", label: "Tehran" }] },
];
export const App = () => {
	const [form] = Form.useForm();
	const [text, setText] = useState("");
	const kind = Form.useWatch("kind", form);
	return (
		<>
			<ConfigProvider wave={{ disabled: true }}>
				<Form
					form={form}
					layout="vertical"
					initialValues={{ people: [{ first: "Ann" }], stars: 3 }}
					onFinish={x => setText("ok " + JSON.stringify(x))}
					onFinishFailed={x => setText("wrong " + x.errorFields.map(y => y.name).join())}
				>
					<Form.Item name="name" label="Name" rules={[{ required: true }, { min: 3 }]} hasFeedback>
						<Input allowClear prefix="@" showCount maxLength={10} />
					</Form.Item>
					<Form.Item name="pass" label="Pass">
						<Input.Password />
					</Form.Item>
					<Form.Item name="kind" label="Kind">
						<Radio.Group options={["a", "b"]} optionType="button" />
					</Form.Item>
					{kind === "b" && (
						<Form.Item name="extra" label="Extra" rules={[{ required: true, message: "extra!" }]}>
							<Input id="extra" />
						</Form.Item>
					)}
					<Form.List name="people">
						{(fields, { add, remove }) => (
							<>
								{fields.map(({ key, name }) => (
									<Space key={key}>
										<Form.Item name={[name, "first"]} rules={[{ required: true }]}>
											<Input className="first" />
										</Form.Item>
										<Button className="remove" onClick={() => remove(name)}>
											-
										</Button>
									</Space>
								))}
								<Button id="add" onClick={() => add()}>
									+
								</Button>
							</>
						)}
					</Form.List>
					<Form.Item name="stars" label="Stars">
						<Rate />
					</Form.Item>
					<Form.Item name="agree" valuePropName="checked">
						<Checkbox id="agree">agree</Checkbox>
					</Form.Item>
					<Button id="send" htmlType="submit" type="primary">
						send
					</Button>
				</Form>
				<p>{text}</p>
				<Select
					id="single"
					showSearch
					style={{ width: 200 }}
					options={["red", "green", "blue"].map(value => ({ value, label: value }))}
				/>
				<Select
					id="many"
					mode="tags"
					style={{ width: 200 }}
					options={[{ label: "group", options: [{ value: "x" }, { value: "y" }] }]}
				/>
				<Cascader id="place" options={options} />
				<TreeSelect id="tree" treeData={options} fieldNames={{ label: "label" }} treeDefaultExpandAll />
				<AutoComplete id="auto" options={[{ value: "one" }, { value: "two" }]} style={{ width: 100 }} />
				<Mentions id="mention" options={[{ value: "ann", label: "ann" }]} />
				<DatePicker id="date" defaultValue={dayjs("2026-05-04")} />
				<DatePicker.RangePicker defaultValue={[dayjs("2026-05-04"), dayjs("2026-05-08")]} />
				<TimePicker id="time" defaultValue={dayjs("2026-05-04T10:20:30")} />
				<InputNumber id="number" defaultValue={3} min={1} max={5} />
				<Slider range defaultValue={[20, 50]} />
				<Switch id="switch" checkedChildren="on" />
				<Segmented options={["day", "week"]} />
				<ColorPicker defaultValue="#1677ff" showText />
				<Upload defaultFileList={[{ uid: "1", name: "a.txt", status: "done" }]}>
					<Button>upload</Button>
				</Upload>
				<Input.OTP length={4} />
				<Input.TextArea autoSize />
				<Flex gap="small">
					<Input.Search enterButton />
				</Flex>
			</ConfigProvider>
		</>
	);
};
export const steps = [
	{ click: "#send" },
	{ fill: "#name", text: "Bobby" },
	{ click: "text=b >> nth=0" },
	{ send: "input[value=b]" },
	{ click: "#add" },
	{ fill: ".first >> nth=1", text: "Eve" },
	{ click: ".remove >> nth=0" },
	{ click: "#agree" },
	{ click: "#send" },
	{ click: "#single" },
	{ type: "gr" },
	{ key: "Enter" },
	{ click: "#many" },
	{ type: "own" },
	{ key: "Enter" },
	{ key: "Escape" },
	{ click: "#place" },
	{ click: "text=Swiss" },
	{ click: "text=Bern" },
	{ click: "#date" },
	{ click: "td[title='2026-05-15']" },
	{ click: "#number" },
	{ key: "ArrowUp" },
	{ click: "#switch" },
	{ click: "text=week" },
	{ focus: "[role=slider]" },
	{ key: "ArrowRight" },
];
export const wait = 700;
