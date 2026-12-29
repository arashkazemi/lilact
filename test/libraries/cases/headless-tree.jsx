import { hotkeysCoreFeature, selectionFeature, syncDataLoaderFeature } from "@headless-tree/core";
import { useTree } from "@headless-tree/react";
const items = { root: ["fruit", "tea"], fruit: ["apple", "pear"], tea: [], apple: [], pear: [] };
export const App = () => {
	const tree = useTree({
		rootItemId: "root",
		getItemName: x => x.getItemData(),
		isItemFolder: x => items[x.getId()].length > 0,
		dataLoader: { getItem: x => x, getChildren: x => items[x] },
		features: [syncDataLoaderFeature, selectionFeature, hotkeysCoreFeature],
	});
	return (
		<div {...tree.getContainerProps()}>
			{tree.getItems().map(x => (
				<button {...x.getProps()} key={x.getId()} style={{ display: "block" }}>
					{x.getItemName()} {String(x.isSelected())}
				</button>
			))}
		</div>
	);
};
export const steps = [{ click: "text=fruit" }, { key: "ArrowDown" }, { click: "text=pear" }];
