import { useState } from "react";
import EmojiPicker from "emoji-picker-react";
export const App = () => {
	const [emoji, set] = useState("");
	return (
		<>
			<b>{emoji}</b>
			<EmojiPicker onEmojiClick={x => set(x.emoji)} emojiStyle="native" height={300} />
		</>
	);
};
export const steps = [{ fill: "input", text: "cat" }, { click: "button[data-epr-part=emoji], button[aria-label*=cat]" }];
export const wait = 900;
