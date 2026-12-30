import { FullScreen, useFullScreenHandle } from "react-full-screen";
import useInfiniteScroll from "react-infinite-scroll-hook";
import { useState } from "react";
import { BrowserView, MobileView, isBrowser, deviceDetect } from "react-device-detect";

export const App = () => {
	const handle = useFullScreenHandle();
	const [n, set] = useState(5);
	const [ref, { rootRef }] = useInfiniteScroll({ loading: false, hasNextPage: n < 12, onLoadMore: () => set(x => x + 3) });
	return <><BrowserView>browser</BrowserView><MobileView>mobile</MobileView><i>{String(isBrowser)}</i><FullScreen handle={handle}><p>{String(handle.active)}</p></FullScreen>
		<ul ref={rootRef} style={{ height: 100, overflow: "auto" }}>{Array.from({ length: n }, (_, i) => <li key={i} style={{ height: 40 }}>{i}</li>)}{n < 12 && <li ref={ref}>loading</li>}</ul></>;
};
export const steps = [{ scroll: "ul", to: 9999 }, { scroll: "ul", to: 9999 }, { scroll: "ul", to: 9999 }];
export const wait = 700;
