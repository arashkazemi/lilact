import { useState } from "react";
import { Accordion, Avatar, Badge, Banner, Button, Card, Checkbox, Dialog, DropdownMenu, Switch, Tabs, TextInput, Calendar } from "@astryxdesign/core";
import * as all from "@astryxdesign/core";

export const App = () => {
	const [on, set] = useState(false);
	const [n, setN] = useState(0);
	return <>
		<Button label="More" onClick={() => setN(x => x + 1)}/>
		<Badge label={`${n} times`}/>
		<Banner status="info" title="Hello" description={`n is ${n}`}/>
		<Avatar name="Ada Lovelace"/>
		<Card>card {n}</Card>
		{all.Switch && <all.Switch label="On" value={on} onChange={set}/>}
		<all.Breadcrumbs>{["a", "b"].map(x => <all.BreadcrumbItem key={x} href="#">{x}</all.BreadcrumbItem>)}</all.Breadcrumbs>
		<all.Blockquote>text</all.Blockquote>
		<all.CodeBlock code="const a = 1;" language="js"/>
	</>;
};
export const steps = [{ click: "button" }, { click: "[role=switch]" }];
