#!/usr/bin/env node

/*

	Lilact
	Copyright (C) 2024-2026 Arash Kazemi <contact.arash.kazemi@gmail.com>
	All rights reserved.
	BSD-2-Clause

	Redistribution and use in source and binary forms, with or without
	modification, are permitted provided that the following conditions are met:

	* Redistributions of source code must retain the above copyright
		notice, this list of conditions and the following disclaimer.
	* Redistributions in binary form must reproduce the above copyright
		notice, this list of conditions and the following disclaimer in the
		documentation and/or other materials provided with the distribution.

	THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
	AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
	IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
	ARE DISCLAIMED. IN NO EVENT SHALL <COPYRIGHT HOLDER> BE LIABLE FOR ANY
	DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES
	(INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES;
	LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND
	ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
	(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
	THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

*/

const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const { createLilactJsxPlugin } = require("../scripts/esbuild-preprocessor-plugin.cjs");
const { buildHot } = require("../scripts/hot-bundle.cjs");


function parseArgs(argv) {
	const args = {};
	for (let i = 2; i < argv.length; i++) {
		const k = argv[i];
		if (!k || !k.startsWith("--")) continue;
		const key = k.slice(2);

		if (key === "watch" || key === "minify" || ["split", "runtime", "react", "hot", "server"].includes(key)) {
			args[key] = true;
			continue;
		}

		args[key] = argv[++i];
	}
	return args;
}

async function run() {
	const args = parseArgs(process.argv);

	const userProjectRoot = process.cwd();
	const userEntry = args.entry ? path.resolve(userProjectRoot, args.entry) : null;

	if (!userEntry) {
		console.error(
			"Usage: lilact-bundler --watch --hot --split --minify --runtime --react --server --entry ./path/to/entry.js --mode production --out ./dist --name bundle"
			);
		process.exit(1);
	}

	const name = args.name ?? "bundle";
	const server = args?.server === true; // it runs in Node, and not in a page
	const hot = args?.hot === true && !server; // the components are replaced in the page, and keep their state
	const mode = args.mode ?? (hot ? "development" : "production");
	const watch = args?.watch === true;
	const minify = args?.minify === true;
	const split = args?.split === true;
	const runtime = args?.runtime === true && !hot; // without the transpiler and the type checker
	const react = args?.react === true; // for the libraries that are made for React

	const userOutDir = args.out
			? path.resolve(userProjectRoot, args.out)
			: path.resolve(userProjectRoot, "dist");

	const logOnBuildPlugin = {
		name: "log-on-build",
		setup(build) {
			build.onStart(() => {
				console.log(`Rebuilt: ${new Date().toISOString()}`);
			});
		},
	};

	const options = {
		entryPoints: {[name]: userEntry},
		bundle: true,
		format: "esm",
		platform: server? "node" : "browser",

		outdir: userOutDir,
			splitting: split,

		sourcemap: true,
		target: [server? "node18" : "es2018"],
		supported: { "import-meta": true }, // Lilact looks for ?debug in its address

		minify,
		define: { "process.env.NODE_ENV": JSON.stringify(mode) }, // the packages look at it, and should do the same on the server and in the page

		absWorkingDir: userProjectRoot,

		// they choose the file of Lilact, see the exports in package.json. The debug switch is on in the development mode.
		conditions: ["module", mode, ...(runtime? ["lilact-runtime"] : [])],
		banner: { js: [
			...server? ['import { createRequire as _createRequire } from "node:module"; const require = _createRequire(import.meta.url);'] : [], // for the packages that aren't modules
			...runtime && mode==="development"? ["globalThis.LILACT_DEBUG === undefined && (globalThis.LILACT_DEBUG = true);"] : [],
		].join("\n") },
		resolveExtensions: [".tsx", ".ts", ".js", ".jsx", ".json"],

		alias: react? { "react": "lilact/react", "react-dom": "lilact/react" } : {},
		inject: react? [path.join(__dirname, "../scripts/react-element.js")] : [],

		loader: {
			".js": "js",
			".jsx": "jsx",
			".ts": "ts",
			".tsx": "tsx",
			".css": "css",
		},

		plugins: [
			createLilactJsxPlugin({ mode, factory: react? "createReactElement" : undefined }),
			logOnBuildPlugin
		],
	};

	// The debug switch is on then, and Lilact looks for its inspector beside itself
	const inspector = path.join(userOutDir, "lilact.inspector.min.js");
	if (server) {} // and there is no page to inspect
	else if (mode === "development") {
		fs.mkdirSync(userOutDir, { recursive: true });
		fs.copyFileSync(path.join(__dirname, "../dist/lilact.inspector.min.js"), inspector);
	}
	else if (path.resolve(userOutDir) !== path.join(__dirname, "../dist")) fs.rmSync(inspector, { force: true }); // it isn't for the visitors

	// The usual build tells the mistakes and has the styles. Its script is replaced by the hot one, if everything is right.
	const hotPlugin = {
		name: "lilact-hot-bundle",
		setup(build) {
			build.onEnd(async ({ errors, metafile, outputFiles }) => {
				if (errors.length) return;
				const root = userProjectRoot, entry = path.relative(root, userEntry).split(path.sep).join("/");
				const result = await buildHot({ metafile, root, entry, name, is_react: react, mode, build: more => esbuild.build({ ...options, splitting: false, inject: [], ...more }) }).catch(x => x);
				if (result.errors?.length) return { errors: result.errors };
				if (result instanceof Error) throw result;
				if (result.circle) console.log(`These files import each other, so the whole page is loaded again after a change: ${result.circle.join(" > ")}`);

				fs.mkdirSync(userOutDir, { recursive: true });
				for (const x of result.circle ? outputFiles : [...result.outputFiles.filter(x => !/\.css(\.map)?$/.test(x.path)), ...outputFiles.filter(x => /\.css(\.map)?$/.test(x.path))]) {
					if (!fs.existsSync(x.path) || !fs.readFileSync(x.path).equals(x.contents)) fs.writeFileSync(x.path, x.contents); // only what is changed, as the page looks for that
				}
			});
		},
	};

	const ctx = await esbuild.context(hot ? { ...options, splitting: false, minify: false, write: false, metafile: true, plugins: [...options.plugins, hotPlugin] } : options);

	const shutdown = async () => {
		try {
			await ctx.dispose();
		} finally {
			process.exit(0);
		}
	};

	if (watch) {
		await ctx.watch();
		console.log(`Watching...`);
	} else {
		await ctx.rebuild();
		await shutdown();
	}


	process.on("SIGINT", shutdown);
	process.on("SIGTERM", shutdown);
}

run().catch((e) => {
	console.error(e);
	process.exit(1);
});
