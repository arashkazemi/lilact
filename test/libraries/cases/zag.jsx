import * as accordion from "@zag-js/accordion";
import * as menu from "@zag-js/menu";
import { Portal, normalizeProps, useMachine } from "@zag-js/react";
const Accordion = () => {
	const service = useMachine(accordion.machine, { id: "acc", collapsible: true });
	const api = accordion.connect(service, normalizeProps);
	return (
		<div {...api.getRootProps()}>
			{["a", "b"].map(value => (
				<div key={value} {...api.getItemProps({ value })}>
					<button {...api.getItemTriggerProps({ value })}>{value}</button>
					<p {...api.getItemContentProps({ value })}>content {value}</p>
				</div>
			))}
		</div>
	);
};
const Menu = () => {
	const service = useMachine(menu.machine, { id: "menu" });
	const api = menu.connect(service, normalizeProps);
	return (
		<>
			<button className="menu" {...api.getTriggerProps()}>
				menu
			</button>
			{api.open && (
				<Portal>
					<div {...api.getPositionerProps()}>
						<ul {...api.getContentProps()}>
							<li {...api.getItemProps({ value: "one" })}>one</li>
							<li {...api.getItemProps({ value: "two" })}>two</li>
						</ul>
					</div>
				</Portal>
			)}
		</>
	);
};
export const App = () => (
	<>
		<Accordion />
		<Menu />
	</>
);
export const steps = [{ click: "text=a" }, { click: "button:text-is('b')" }, { click: ".menu" }, { key: "ArrowDown" }, { key: "Escape" }];
