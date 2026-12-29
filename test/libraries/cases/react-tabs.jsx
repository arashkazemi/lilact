import { Tabs, TabList, Tab, TabPanel } from "react-tabs";
import Sk from "react-loading-skeleton";

export const App = () => (
	<>
		<Tabs>
			<TabList>
				<Tab id="a">A</Tab>
				<Tab id="b">B</Tab>
			</TabList>
			<TabPanel>1</TabPanel>
			<TabPanel>2</TabPanel>
		</Tabs>
		<Sk count={2} />
	</>
);

export const steps = [{ click: "[role=tab]" }, { key: "ArrowRight" }];
