import { useState } from "react";
import S from "rc-slider";
import T from "rc-tree";

export const App = () => {
	const [v, s] = useState(20);
	return (
		<div style={{ width: 200 }}>
			<S value={v} onChange={s} />
			{v}
			<T defaultExpandAll checkable treeData={[{ key: "1", title: "p", children: [{ key: "2", title: "c" }] }]} />
		</div>
	);
};

export const steps = [{ focus: ".rc-slider-handle" }, { key: "ArrowRight" }, { send: ".rc-tree-checkbox" }];
