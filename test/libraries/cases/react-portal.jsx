import { Portal, PortalWithState } from "react-portal";
export const App = () => (
	<>
		<Portal>
			<p>in the body</p>
		</Portal>
		<PortalWithState closeOnOutsideClick closeOnEsc>
			{({ openPortal, closePortal, isOpen, portal }) => (
				<>
					<button id="open" onClick={openPortal}>
						{String(isOpen)}
					</button>
					{portal(
						<p>
							portal{" "}
							<button id="close" onClick={closePortal}>
								close
							</button>
						</p>,
					)}
				</>
			)}
		</PortalWithState>
	</>
);
export const steps = [{ click: "#open" }, { click: "#close" }, { click: "#open" }, { key: "Escape" }];
