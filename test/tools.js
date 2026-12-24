const frames = count => new Promise(resolve => {
	const next = () => (count-- > 0 ? requestAnimationFrame(next) : resolve());
	next();
});

/** Helpers that are given to every case. */
export function createTools(Lilact)
{
	const root = document.getElementById("root");
	const files = {};

	Lilact.resolver = path => files[path];

	const tools = {
		Lilact,
		root,
		files,

		/** Waits until the scheduled renders and effects are done. */
		async settle() {
			for (let i = 0; i < 3; i++) {
				await new Promise(resolve => setTimeout(resolve, 5));
				await frames(2);
			}
		},

		/** Runs a module and returns its exports. */
		run: (code, path = "main.jsx") => Lilact.run(code, path),

		/** Runs a module, renders its default export, and waits for it. */
		async mount(code, path) {
			const { default: App } = tools.run(code, path);
			const app = Lilact.createRoot(root);
			app.render(Lilact.createComponent(App, {}));
			await tools.settle();
			return app;
		},

		type(field, value) {
			Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), "value").set.call(field, value);
			field.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));
		},

		/** Collects what reaches Lilact's global error handler, as { file, line, text }, instead of leaving dialogs open. */
		async errors(action) {
			let thrown;
			try { await action(); } catch (error) { thrown = error; }
			if (thrown) Lilact.globalErrorHandler(thrown);
			await tools.settle();

			return [...document.querySelectorAll("dialog")].filter(x => x.textContent.includes("Error!")).map(dialog => {
				const [, file, line] = dialog.querySelector("b").textContent.match(/^(?:At (.*?))?(?:: Line (\d+))?$/);
				const text = dialog.textContent;
				const current = dialog.querySelector("red pre")?.textContent.trim();
				dialog.remove();
				return { file, line: Number(line), text, current };
			});
		},

		equal(actual, expected, what = "value") {
			const [a, b] = [actual, expected].map(x => JSON.stringify(x));
			if (a !== b) throw new Error(`${what}: expected ${b} but got ${a}`);
		},

		ok(value, what) {
			if (!value) throw new Error(what);
		},
	};

	return tools;
}
