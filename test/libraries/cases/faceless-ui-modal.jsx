import { Modal, ModalContainer, ModalProvider, ModalToggler } from "@faceless-ui/modal";
export const App = () => (
	<ModalProvider transTime={100}>
		<ModalToggler slug="one" id="open">
			open
		</ModalToggler>
		<ModalContainer />
		<Modal slug="one">
			<p>inside</p>
			<ModalToggler slug="one" id="close">
				close
			</ModalToggler>
		</Modal>
	</ModalProvider>
);
export const steps = [{ click: "#open" }, { send: "#close" }];
export const wait = 700;
