import SimpleBar from "simplebar-react";
import { OverlayScrollbarsComponent } from "overlayscrollbars-react";
export const App = () => (
	<>
		<SimpleBar style={{ maxHeight: 100, width: 200 }} autoHide={false}>
			<p style={{ height: 500 }}>long</p>
		</SimpleBar>
		<OverlayScrollbarsComponent style={{ height: 100, width: 200 }}>
			<p style={{ height: 500 }}>long</p>
		</OverlayScrollbarsComponent>
	</>
);
export const steps = [{ scroll: ".simplebar-content-wrapper", to: 100 }];
export const wait = 900;
