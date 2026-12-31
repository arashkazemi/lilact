// What lilact-bundler --hot adds to the page. See hot-bundle.cjs.

const isComponent = (name, value) => (typeof value === "function" || typeof value === "object" && value !== null && /^[A-Z]/.test(name) && !value.Provider) && /^[A-Z]/.test(name === "default" ? value.displayName || value.name || "" : name);

export function startHot(Lilact, options, sources, packages) {
	const { name, entry, is_react, mode, needs } = options;
	const modules = Lilact.required_scripts, waiting = new Set; // the changed files that couldn't run yet
	const dialogs = [];
	let current = sources;

	globalThis.process ??= { env: { NODE_ENV: mode } };
	Object.assign(Lilact.importObjectPaths, packages);
	const older = Lilact.resolver;
	Lilact.resolver = path => current[path] ?? older?.(path);

	// The files that have to run for a change. A file that only exports components is enough by itself, as they are replaced in the page.
	// Otherwise the files that import it have what it was. If this goes up to the first one, the page starts again.
	function filesFor(changed, imports) {
		const files = new Set;
		const add = path => {
			if (files.has(path)) return true;
			if (path === entry) return false;
			if (!modules[path]?.loaded && !waiting.has(path)) return true; // it isn't needed yet, and gets the new code then
			files.add(path);
			const values = Object.entries(modules[path].last_exports ?? modules[path].exports ?? {});
			if (values.length && values.every(([name, value]) => isComponent(name, value))) return true;
			const users = Object.keys(imports).filter(x => imports[x].includes(path));
			return users.length > 0 && users.every(add);
		};
		if (!changed.every(add)) return;

		const sorted = new Set, sort = path => { if (!files.has(path) || sorted.has(path)) return; files.delete(path); for (const x of imports[path] ?? []) sort(x); sorted.add(path); };
		for (const x of [...files]) sort(x);
		return sorted;
	}

	(globalThis.LILACT_HOT ??= {})[name] = (next, sources) => {
		const changed = [...Object.keys(sources).filter(x => sources[x] !== current[x]), ...waiting];
		const files = next.needs === needs ? filesFor(changed, next.imports) : undefined;
		if (!files) return void location.reload();

		globalThis.LILACT_HOT.is_updated = true;
		current = sources;
		for (const x of changed) waiting.add(x);
		for (const x of dialogs.splice(0)) x.remove();
		try {
			for (const x of files) { waiting.add(x); Lilact.run(sources[x], x); }
			waiting.clear();
		}
		catch (error) { // what is in the page stays as it was
			if (!Lilact.debug) return void console.error(error);
			const older = new Set(document.querySelectorAll("dialog"));
			Lilact.globalErrorHandler(error);
			dialogs.push(...[...document.querySelectorAll("dialog")].filter(x => !older.has(x)));
		}
	};

	Lilact.require(entry, is_react ? { requirer: { path: "", is_react } } : undefined);
}
