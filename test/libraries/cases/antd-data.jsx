import { useState } from "react";
import {
	Alert,
	Avatar,
	Badge,
	Breadcrumb,
	Button,
	Calendar,
	Card,
	Carousel,
	Collapse,
	ConfigProvider,
	Descriptions,
	Divider,
	Empty,
	Pagination,
	Progress,
	QRCode,
	Result,
	Skeleton,
	Space,
	Statistic,
	Steps,
	Table,
	Tabs,
	Tag,
	Timeline,
	Tree,
	Typography,
	Watermark,
	theme,
} from "antd";
import dayjs from "dayjs";
const data = Array.from({ length: 23 }, (_, i) => ({ key: i, name: "row " + i, age: (i * 7) % 23, tags: i % 2 ? ["a"] : ["a", "b"] }));
const columns = [
	{ title: "Name", dataIndex: "name", filters: [{ text: "ones", value: "1" }], onFilter: (value, x) => x.name.includes(value) },
	{ title: "Age", dataIndex: "age", sorter: (a, b) => a.age - b.age },
	{
		title: "Tags",
		dataIndex: "tags",
		render: list =>
			list.map(x => (
				<Tag key={x} color="blue">
					{x}
				</Tag>
			)),
	},
];
export const App = () => {
	const [dark, setDark] = useState(false);
	const [step, setStep] = useState(0);
	const [keys, setKeys] = useState([]);
	return (
		<ConfigProvider
			wave={{ disabled: true }}
			theme={{ algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm, token: { colorPrimary: "#a56aff" } }}
		>
			<Button id="dark" onClick={() => setDark(!dark)}>
				dark
			</Button>
			<Table
				size="small"
				columns={columns}
				dataSource={data}
				pagination={{ pageSize: 5 }}
				rowSelection={{ selectedRowKeys: keys, onChange: setKeys }}
				expandable={{ expandedRowRender: x => <i>more of {x.name}</i> }}
				summary={() => (
					<Table.Summary.Row>
						<Table.Summary.Cell index={0} colSpan={5}>
							{keys.join()}
						</Table.Summary.Cell>
					</Table.Summary.Row>
				)}
			/>
			<Tabs items={["one", "two"].map(key => ({ key, label: key, children: "tab " + key }))} />
			<Collapse
				accordion
				items={[
					{ key: "1", label: "panel a", children: "inside a" },
					{ key: "2", label: "panel b", children: "inside b" },
				]}
			/>
			<Tree
				checkable
				defaultExpandAll
				treeData={[
					{
						title: "root",
						key: "r",
						children: [
							{ title: "leaf", key: "l" },
							{ title: "leaf 2", key: "m" },
						],
					},
				]}
			/>
			<Steps current={step} items={[{ title: "a" }, { title: "b" }]} />
			<Button id="step" onClick={() => setStep(step + 1)}>
				step
			</Button>
			<Calendar fullscreen={false} defaultValue={dayjs("2026-05-04")} />
			<Pagination showQuickJumper defaultCurrent={2} total={90} showSizeChanger={false} />
			<Descriptions bordered items={[{ key: 1, label: "name", children: "Ann" }]} />
			<Statistic title="sum" value={112893} precision={2} />
			<Progress percent={step * 40} />
			<Progress type="circle" percent={30} />
			<Timeline items={[{ children: "a" }, { children: "b", color: "red" }]} />
			<Card title="card" extra="x" loading={step === 0}>
				card text
			</Card>
			<Skeleton active avatar />
			<Badge count={step}>
				<Avatar>U</Avatar>
			</Badge>
			<Breadcrumb items={[{ title: "home" }, { title: "here" }]} />
			<Alert title="note" closable />
			<Typography.Paragraph editable={{ onChange() {} }} copyable>
				words
			</Typography.Paragraph>
			<Typography.Title level={3}>title</Typography.Title>
			<Divider>or</Divider>
			<Empty />
			<Result status="success" title="done" />
			<QRCode value="lilact" type="svg" />
			<Carousel>
				<p>1</p>
				<p>2</p>
			</Carousel>
			<Watermark content="w">
				<Space>inside</Space>
			</Watermark>
		</ConfigProvider>
	);
};
export const steps = [
	{ click: "#dark" },
	{ click: "th:has-text('Age')" },
	{ click: "th:has-text('Age')" },
	{ click: "tbody input[type=checkbox] >> nth=1" },
	{ click: ".ant-table-row-expand-icon >> nth=0" },
	{ click: ".ant-table-pagination [title='3']" },
	{ click: ".ant-table-filter-trigger" },
	{ click: ".ant-dropdown li:has-text('ones')" },
	{ click: ".ant-dropdown button:has-text('OK')" },
	{ click: "[role=tab]:has-text('two')" },
	{ click: "text=panel a" },
	{ click: "text=panel b" },
	{ click: ".ant-tree-checkbox >> nth=1" },
	{ click: ".ant-tree-switcher >> nth=0" },
	{ click: "#step" },
	{ click: ".ant-picker-calendar td[title='2026-05-15']" },
	{ click: ".ant-typography-edit" },
	{ type: "x" },
	{ key: "Enter" },
];
export const wait = 700;
