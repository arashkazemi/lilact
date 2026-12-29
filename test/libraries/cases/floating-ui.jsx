import { useState } from "react";
import {
	useFloating,
	useHover,
	useClick,
	useDismiss,
	useRole,
	useInteractions,
	FloatingPortal,
	FloatingFocusManager,
	offset,
	flip,
} from "@floating-ui/react";

export const App = () => {
	const [o, s] = useState(false);
	const { refs, floatingStyles, context } = useFloating({ open: o, onOpenChange: s, middleware: [offset(5), flip()] });
	const i = useInteractions([useClick(context), useDismiss(context), useRole(context)]);
	return (
		<>
			<button id="b" ref={refs.setReference} {...i.getReferenceProps()}>
				r
			</button>
			{o && (
				<FloatingPortal>
					<FloatingFocusManager context={context}>
						<div ref={refs.setFloating} style={floatingStyles} {...i.getFloatingProps()}>
							pop<button>in</button>
						</div>
					</FloatingFocusManager>
				</FloatingPortal>
			)}
		</>
	);
};

export const steps = [{ click: "#b" }, { key: "Escape" }, { click: "#b" }, { clickAt: [400, 400] }];
