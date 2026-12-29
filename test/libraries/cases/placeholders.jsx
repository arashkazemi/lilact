import { useState } from "react";
import Skeleton, { SkeletonTheme } from "react-loading-skeleton";
import ContentLoader, { Facebook } from "react-content-loader";
import { BeatLoader, ClipLoader, PuffLoader } from "react-spinners";
export const App = () => {
	const [on, set] = useState(true);
	return (
		<>
			<button onClick={() => set(!on)}>toggle</button>
			<SkeletonTheme baseColor="#eee">{on ? <Skeleton count={3} width={100} /> : "ready"}</SkeletonTheme>
			<ContentLoader uniqueKey="a" viewBox="0 0 100 50">
				<rect width="50" height="10" />
			</ContentLoader>
			<Facebook uniqueKey="b" />
			<BeatLoader loading={on} />
			<ClipLoader color="red" size={on ? 20 : 40} />
			<PuffLoader />
		</>
	);
};
export const steps = [{ click: "button" }, { click: "button" }];
