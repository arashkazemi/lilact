import { AssistantRuntimeProvider, ComposerPrimitive, MessagePrimitive, ThreadPrimitive, useLocalRuntime } from "@assistant-ui/react";
const Message = () => (
	<MessagePrimitive.Root>
		<MessagePrimitive.Parts />
	</MessagePrimitive.Root>
);
export const App = () => {
	const runtime = useLocalRuntime({
		async run({ messages }) {
			return { content: [{ type: "text", text: `answer ${messages.length}` }] };
		},
	});
	return (
		<AssistantRuntimeProvider runtime={runtime}>
			<ThreadPrimitive.Root>
				<ThreadPrimitive.Viewport>
					<ThreadPrimitive.Empty>empty</ThreadPrimitive.Empty>
					<ThreadPrimitive.Messages components={{ Message }} />
				</ThreadPrimitive.Viewport>
				<ComposerPrimitive.Root>
					<ComposerPrimitive.Input placeholder="ask" />
					<ComposerPrimitive.Send>send</ComposerPrimitive.Send>
				</ComposerPrimitive.Root>
			</ThreadPrimitive.Root>
		</AssistantRuntimeProvider>
	);
};
export const steps = [
	{ fill: "textarea", text: "hello" },
	{ click: "text=send" },
	{ fill: "textarea", text: "again" },
	{ click: "text=send" },
];
export const wait = 900;
