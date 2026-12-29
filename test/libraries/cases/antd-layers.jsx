import { useState } from "react";
import {
	Affix,
	Anchor,
	App as Shell,
	Button,
	ConfigProvider,
	Drawer,
	Dropdown,
	FloatButton,
	Layout,
	Menu,
	Modal,
	Popconfirm,
	Popover,
	Splitter,
	Spin,
	Tooltip,
	Tour,
	message,
	Flex,
} from "antd";
import { useRef } from "react";
const Inner = () => {
	const { modal, notification } = Shell.useApp();
	const [messages, holder] = message.useMessage();
	const [open, set] = useState("");
	const [n, count] = useState(0);
	const ref = useRef(null);
	const close = () => set("");
	return (
		<>
			{holder}
			<Menu
				mode="inline"
				style={{ width: 200 }}
				defaultSelectedKeys={["a"]}
				items={[
					{ key: "a", label: "first" },
					{
						key: "sub",
						label: "more",
						children: [
							{ key: "b", label: "second" },
							{ key: "g", type: "group", label: "group", children: [{ key: "c", label: "third" }] },
						],
					},
				]}
			/>
			<Flex wrap>
				{["modal", "drawer", "tour"].map(x => (
					<Button key={x} id={x} ref={x === "tour" ? ref : undefined} onClick={() => set(x)}>
						{x}
					</Button>
				))}
				<Button
					id="confirm"
					onClick={async () => {
						if (await modal.confirm({ title: "sure?" })) count(100);
					}}
				>
					confirm {n}
				</Button>
				<Button id="note" onClick={() => notification.info({ title: "note", description: "text", duration: 0 })}>
					note
				</Button>
				<Button id="message" onClick={() => messages.success("saved", 0)}>
					message
				</Button>
				<Dropdown
					trigger={["click"]}
					menu={{
						items: [
							{ key: 1, label: "cut" },
							{ key: 2, label: "sub", children: [{ key: 3, label: "deep" }] },
						],
						onClick: x => count(Number(x.key)),
					}}
				>
					<Button id="drop">drop</Button>
				</Dropdown>
				<Popover content="pop text" trigger="click">
					<Button id="pop">pop</Button>
				</Popover>
				<Popconfirm title="delete?" onConfirm={() => count(n + 1)}>
					<Button id="ask">ask</Button>
				</Popconfirm>
				<Tooltip title="help" mouseEnterDelay={0}>
					<Button id="tip">tip</Button>
				</Tooltip>
			</Flex>
			<Modal title="title" open={open === "modal"} onOk={close} onCancel={close}>
				<input id="inner" />
			</Modal>
			<Drawer title="side" open={open === "drawer"} onClose={close} extra={<b>x</b>}>
				drawer text
			</Drawer>
			<Tour open={open === "tour"} onClose={close} steps={[{ title: "here", target: () => ref.current }, { title: "end" }]} />
			<Layout>
				<Layout.Sider width={100}>side</Layout.Sider>
				<Layout.Content>
					<Splitter style={{ height: 60 }}>
						<Splitter.Panel defaultSize="40%">left</Splitter.Panel>
						<Splitter.Panel>right</Splitter.Panel>
					</Splitter>
				</Layout.Content>
			</Layout>
			<Spin spinning={open !== ""}>spin</Spin>
			<Affix offsetTop={0}>
				<i>fixed</i>
			</Affix>
			<Anchor items={[{ key: 1, href: "#x", title: "x" }]} />
			<FloatButton />
		</>
	);
};
export const App = () => (
	<ConfigProvider wave={{ disabled: true }}>
		<Shell>
			<Inner />
		</Shell>
	</ConfigProvider>
);
export const steps = [
	{ click: "text=more" },
	{ click: "text=third" },
	{ click: "#modal" },
	{ click: "#inner" },
	{ key: "Escape" },
	{ click: "#drawer" },
	{ key: "Escape" },
	{ click: "#confirm" },
	{ click: ".ant-modal-confirm button:has-text('OK')" },
	{ click: "#note" },
	{ click: "#message" },
	{ click: "#drop" },
	{ click: "text=cut" },
	{ click: "#pop" },
	{ click: "#ask" },
	{ click: ".ant-popconfirm button:has-text('OK')" },
	{ hover: "#tip" },
	{ click: "#tour" },
	{ click: ".ant-tour button:has-text('Next')" },
	{ click: ".ant-tour button:has-text('Finish')" },
];
export const wait = 900;
