/*
	lilact-bundler --hot. The usual build finds the files and the mistakes, and then a second one is written: it has the files of the project
	as they are, and Lilact runs them in the page. So a change only replaces the components that it is about, and they keep their state. If
	the bundle is loaded once more in the same page, it only gives the changed files to the first one, see hot-client.js.
*/

const fs = require("fs");
const path = require("path");

const CODE = /\.(?:jsx?|mjs|tsx?)$/, NAMES = /((?:\bfrom|\bimport|\brequire)\s*\(?\s*)(["'])([^"'\n]+)\2/g;
// A package can also be a link to a folder elsewhere
const isOwn = (file, name) => CODE.test(file) && !/(?:^|[\\/])node_modules[\\/]|^[\w-]{2,}:|^\(/.test(file) && (name.startsWith(".") || !file.startsWith("../"));

// The files that are only imported for their types aren't in the build, but the types are checked in the page too
function findTypes(root, importer, name) {
	if (!name.startsWith(".")) return;
	const base = path.posix.join(path.posix.dirname(importer), name);
	return [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`, `${base}/index.tsx`].find(x => /\.tsx?$/.test(x) && fs.existsSync(path.join(root, x)));
}

/** What is in the bundle, from the metafile of the usual build: `sources`, `imports` between them, `packages` and the `assets`. */
function collect(root, inputs, entry) {
	const sources = {}, imports = {}, packages = new Map, assets = new Set;

	const add = file => {
		if (file in sources) return;
		sources[file] = "";
		imports[file] = [];
		const targets = new Map((inputs[file]?.imports ?? []).filter(x => x.original).map(x => [x.original, x.path]));

		sources[file] = fs.readFileSync(path.join(root, file), "utf8").replace(NAMES, (all, before, quote, name) => {
			const target = targets.get(name) ?? findTypes(root, file, name);
			if (target === undefined) return all;
			if (isOwn(target, name)) {
				add(target);
				if (targets.has(name)) imports[file].push(target);
				const next = path.posix.relative(path.posix.dirname(file), target);
				return `${before}${quote}${next.startsWith(".") ? next : `./${next}`}${quote}`;
			}
			if (target.endsWith(".css") && !target.includes("node_modules")) { assets.add(target); return `${before}${quote}asset:${target}${quote}`; }
			const key = /^\.{0,2}\//.test(name) ? `asset:${target}` : name; // a name is the same package in every file
			packages.set(key, key === name ? name : target);
			return `${before}${quote}${key}${quote}`;
		});
	};
	add(entry);
	return { sources, imports, packages, assets };
}

/** Files that import each other, like ["a.js", "b.js", "a.js"]. They can only run together. */
function findCircle(imports, entry) {
	const known = new Set, way = [];
	const visit = file => {
		if (way.includes(file)) return [...way.slice(way.indexOf(file)), file];
		if (known.has(file)) return;
		known.add(file);
		way.push(file);
		for (const x of imports[file]) { const found = visit(x); if (found) return found; }
		way.pop();
	};
	return visit(entry);
}

/**
 * @param {object} options
 * @param {object} options.metafile - Of the usual build.
 * @param {string} options.entry - Its entry, as it is in the metafile.
 * @param {(more: object) => Promise<object>} options.build - Makes a build with the same options.
 * @returns {Promise<object>} The result of the build. Its outputs aren't written. Or the `circle`, if the files can't be replaced one by one.
 */
async function buildHot({ metafile, root, entry, name, is_react, mode, build }) {
	const { sources, imports, packages, assets } = collect(root, metafile.inputs, entry), json = x => JSON.stringify(x), circle = findCircle(imports, entry);
	if (circle) return { circle };
	const absolute = x => json(path.join(root, x)), list = [...packages].filter(([key]) => key !== "lilact" && key !== "@emotion/css");
	const stamp = [...packages].filter(([key]) => key.startsWith("asset:")).map(([, x]) => fs.readFileSync(path.join(root, x), "utf8")); // the data that is in the bundle

	const contents = {
		main: `const options = ${json({ name, entry, is_react, imports, needs: json([[...packages.keys()].sort(), [...assets].sort(), stamp]) })}, sources = ${json(sources)};
			const update = globalThis.LILACT_HOT?.[options.name];
			if (update) update(options, sources); else require("lilact-hot:first").start(options, sources);`,
		first: `import Lilact from "lilact";
			import { startHot } from ${json(path.join(__dirname, "hot-client.js"))};
			${list.map(([key, x], i) => `import * as package_${i} from ${key.startsWith("asset:") ? absolute(x) : json(x)};`).join("\n")}
			export const start = (options, sources) => startHot(Lilact, { ...options, mode: ${json(mode)} }, sources, { ${[...list.map(([key], i) => `${json(key)}: package_${i}`), ...[...assets].map(x => `${json(`asset:${x}`)}: {}`)].join(", ")} });`,
	};
	return build({
		entryPoints: { [name]: "lilact-hot:main" },
		write: false,
		logLevel: "silent",
		plugins: [{
			name: "lilact-hot",
			setup(build) {
				build.onResolve({ filter: /^lilact-hot:/ }, ({ path }) => ({ path: path.slice(11), namespace: "lilact-hot" }));
				build.onLoad({ filter: /.*/, namespace: "lilact-hot" }, ({ path }) => ({ contents: contents[path], loader: "js", resolveDir: root }));
			},
		}],
	});
}

module.exports = { buildHot };
