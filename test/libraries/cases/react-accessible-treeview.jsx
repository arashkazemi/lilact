import { useState } from "react";
import TreeView, { flattenTree } from "react-accessible-treeview";
import { Reorder } from "motion/react";
import { List, arrayMove } from "react-movable";

const tree = flattenTree({ name: "", children: [{ name: "Fruits", children: [{ name: "Apple" }, { name: "Pear" }] }, { name: "Drinks", children: [{ name: "Tea" }] }] });
export const App = () => {
	const [list, set] = useState(["a", "b", "c"]);
	return <>
		<TreeView data={tree} aria-label="t" multiSelect propagateSelect togglableSelect nodeRenderer={({ element, isExpanded, isSelected, getNodeProps, level, handleSelect }) => <div {...getNodeProps()} style={{ paddingLeft: 10 * level }}><input type="checkbox" readOnly checked={isSelected} onClick={x => { handleSelect(x); x.stopPropagation(); }}/>{element.name}{isExpanded ? "-" : "+"}</div>}/>
		<List values={list} onChange={({ oldIndex, newIndex }) => set(arrayMove(list, oldIndex, newIndex))} renderList={({ children, props }) => { const { key, ...p } = props; return <ul key={key} {...p}>{children}</ul>; }} renderItem={({ value, props }) => { const { key, ...p } = props; return <li key={key} {...p} id={value}>{value}</li>; }}/>
	</>;
};
export const steps = [{ click: "text=Fruits" }, { click: "[role=group] input, .tree-branch-wrapper input" }, { focus: "#a" }, { key: "Space" }, { key: "ArrowDown" }, { key: "Space" }];
export const wait = 700;
