import { EmojiPicker } from "frimousse";
const data = [
	{ emoji: "🐈", hexcode: "1F408", label: "cat", group: 3, order: 1, version: 1, tags: ["pet"] },
	{ emoji: "🐕", hexcode: "1F415", label: "dog", group: 3, order: 2, version: 0.7, tags: ["pet"] },
];
const messages = { groups: [{ key: "animals-nature", message: "animals", order: 3 }], skinTones: [], subgroups: [] };
const { fetch } = window;
window.fetch = (url, options) => {
	return String(url).includes("/emojibase/")
		? Promise.resolve(new Response(JSON.stringify(url.includes("messages") ? messages : data), { headers: { etag: "1" } }))
		: fetch(url, options);
};
export const App = () => (
	<EmojiPicker.Root emojibaseUrl="/emojibase">
		<EmojiPicker.Search />
		<EmojiPicker.Viewport style={{ height: 200 }}>
			<EmojiPicker.Loading>loading</EmojiPicker.Loading>
			<EmojiPicker.Empty>none</EmojiPicker.Empty>
			<EmojiPicker.List />
		</EmojiPicker.Viewport>
	</EmojiPicker.Root>
);
export const steps = [
	{ fill: "input", text: "dog" },
	{ fill: "input", text: "nothing" },
];
export const wait = 700;
