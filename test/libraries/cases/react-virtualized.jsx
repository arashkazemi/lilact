import { List } from "react-virtualized";

export const App = () => (
	<div style={{ height: 100 }}>
		<List
			width={200}
			height={100}
			rowCount={300}
			rowHeight={20}
			rowRenderer={({ key, index, style }) => (
				<div key={key} style={style}>
					v{index}
				</div>
			)}
		/>
	</div>
);

export const steps = [{ scroll: ".ReactVirtualized__List", to: 700 }];
