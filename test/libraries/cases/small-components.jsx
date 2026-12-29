import { useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { useCollapse } from "react-collapsed";
import { JsonView } from "react-json-view-lite";
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

const Bad = ({ b }) => {
	if (b) throw new Error("x");
	return "ok";
};
export const App = () => {
	const [b, s] = useState(false);
	const { getCollapseProps, getToggleProps, isExpanded } = useCollapse({ duration: 0 });
	return (
		<>
			<button id="b" onClick={() => s(true)}>
				x
			</button>
			<ErrorBoundary
				fallbackRender={({ error, resetErrorBoundary }) => (
					<button
						id="r"
						onClick={() => {
							s(false);
							resetErrorBoundary();
						}}
					>
						{error.message}
					</button>
				)}
			>
				<Bad b={b} />
			</ErrorBoundary>
			<button id="c" {...getToggleProps()}>
				{String(isExpanded)}
			</button>
			<div {...getCollapseProps()}>col</div>
			<JsonView data={{ a: [1] }} />
			<TransformWrapper>
				<TransformComponent>
					<p>z</p>
				</TransformComponent>
			</TransformWrapper>
		</>
	);
};

export const steps = [{ click: "#b" }, { click: "#r" }, { click: "[aria-controls^=react-collapsed]" }];
