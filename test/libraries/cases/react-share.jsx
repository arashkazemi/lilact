import { EmailIcon, EmailShareButton, FacebookIcon, FacebookShareButton, XIcon } from "react-share";
export const App = () => (
	<>
		<FacebookShareButton url="https://lilact.dev">
			<FacebookIcon size={32} round />
		</FacebookShareButton>
		<EmailShareButton url="https://lilact.dev" subject="Lilact">
			<EmailIcon size={32} />
		</EmailShareButton>
		<XIcon size={20} />
	</>
);
export const steps = [];
