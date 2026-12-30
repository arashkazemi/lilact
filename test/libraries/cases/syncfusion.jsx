import { useState } from "react";
import { ButtonComponent, CheckBoxComponent, SwitchComponent } from "@syncfusion/ej2-react-buttons";
import { GridComponent, ColumnsDirective, ColumnDirective, Inject, Page, Sort } from "@syncfusion/ej2-react-grids";

const data = Array.from({ length: 6 }, (_, i) => ({ id: i, name: `n${(i * 5) % 6}` }));
export const App = () => {
	const [n, set] = useState(0);
	return <>
		<ButtonComponent id="b" isPrimary={n > 0} onClick={() => set(x => x + 1)}>more {n}</ButtonComponent>
		<CheckBoxComponent label="check" checked={n % 2 === 1}/>
		<SwitchComponent checked={n > 1}/>
		<GridComponent dataSource={data} allowSorting allowPaging pageSettings={{ pageSize: 4 }}><ColumnsDirective><ColumnDirective field="id" headerText="Id" width="60"/><ColumnDirective field="name" headerText="Name" template={x => <b>{x.name}</b>}/></ColumnsDirective><Inject services={[Page, Sort]}/></GridComponent>
	</>;
};
export const steps = [{ click: "#b" }, { click: "#b" }, { click: ".e-headercell" }];
export const wait = 900;
