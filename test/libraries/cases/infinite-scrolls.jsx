import { useState } from "react";
import InfiniteScroll from "react-infinite-scroll-component";
import Scroller from "react-infinite-scroller";
import ReactList from "react-list";
export const App = () => {
	const [n, set] = useState(20);
	return (
		<>
			<div id="one" style={{ height: 150, overflow: "auto" }}>
				<InfiniteScroll
					dataLength={n}
					next={() => set(x => x + 20)}
					hasMore={n < 60}
					loader={<b>loading</b>}
					endMessage={<b>end</b>}
					scrollableTarget="one"
				>
					{Array.from({ length: n }, (_, i) => (
						<p key={i} style={{ height: 20, margin: 0 }}>
							{i}
						</p>
					))}
				</InfiniteScroll>
			</div>
			<div id="two" style={{ height: 100, overflow: "auto" }}>
				<Scroller loadMore={() => {}} hasMore={false} useWindow={false}>
					<p>content</p>
				</Scroller>
			</div>
			<div id="three" style={{ height: 100, overflow: "auto" }}>
				<ReactList
					length={200}
					type="uniform"
					itemRenderer={(i, key) => (
						<div key={key} style={{ height: 20 }}>
							{i}
						</div>
					)}
				/>
			</div>
		</>
	);
};
export const steps = [
	{ scroll: "#one > div > div, #one", to: 1000 },
	{ scroll: "#three", to: 1500 },
];
export const wait = 700;
