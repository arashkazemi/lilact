import { useState } from "react";
import { Button, Select, Table, Modal, Input, Tabs, Form, Checkbox, DatePicker } from "antd";

export const App = () => {
	const [o, s] = useState(false);
	const [t, st] = useState("");
	return (
		<div>
			<Button id="b" type="primary" onClick={() => s(true)}>
				open
			</Button>
			<Modal open={o} title="M" onCancel={() => s(false)} onOk={() => s(false)}>
				body
			</Modal>
			<Input id="i" value={t} onChange={e => st(e.target.value)} />
			<Tabs
				items={[
					{ key: "1", label: "one", children: "c1" },
					{ key: "2", label: "two", children: "c2" },
				]}
			/>
			<Table
				rowKey="k"
				columns={[{ title: "N", dataIndex: "n", sorter: (a, b) => a.n - b.n }]}
				dataSource={[
					{ k: 1, n: 3 },
					{ k: 2, n: 1 },
				]}
			/>
			<Checkbox>c</Checkbox>
			<Form onFinish={v => st(JSON.stringify(v))}>
				<Form.Item name="q" rules={[{ required: true }]}>
					<Input id="q" />
				</Form.Item>
				<Button id="sub" htmlType="submit">
					go
				</Button>
			</Form>
		</div>
	);
};

export const steps = [
	{ fill: "#i", text: "hello" },
	{ click: ".ant-tabs-tab:nth-child(2) .ant-tabs-tab-btn" },
	{ click: ".ant-checkbox-input" },
	{ click: "#sub" },
	{ fill: "#q", text: "z" },
	{ click: "#sub" },
	{ click: ".ant-table-column-sorters" },
	{ click: "#b" },
	{ click: ".ant-modal .ant-btn-primary" },
];
export const wait = 500; // it has longer animations
