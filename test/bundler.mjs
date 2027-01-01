/* Checks what lilact-bundler makes with its options, and the files in dist: node test/bundler.mjs */
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(project, ".tmp", "bundler");
const read = file => fs.readFileSync(path.resolve(out, file), "utf8");
const switchesOn = code => /LILACT_DEBUG\s*=\s*(true|!0)/.test(code);

function check(name, passed, note)
{
	console.log(`${passed ? "pass" : "FAIL"}  ${name}${!passed && note ? `: ${note}` : ""}`);
	if (!passed) process.exitCode = 1;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "main.jsx"), `import { render } from "lilact"; render(<p>Hi</p>, "#app");`);

const sizes = {};

for (const mode of ["development", "production"]) for (const option of ["", "--runtime"]) {
	const name = mode + option;
	execFileSync(process.execPath, ["bin/bundle.cjs", "--entry", `${out}/main.jsx`, "--mode", mode, "--name", name, "--minify", "--out", out, ...option ? [option] : []], { cwd: project, stdio: "pipe" });

	const code = read(`${name}.js`);
	sizes[name] = code.length;
	if (mode === "development") check(`bundler: the inspector is beside ${name}`, fs.existsSync(path.join(out, "lilact.inspector.min.js")));
	check(`bundler: the debug switch in ${name}`, switchesOn(code) === (mode === "development"));
	check(`bundler: where the elements are written in ${name}`, /LOCATION\]: ?\[".tmp\/bundler\/main.jsx", ?0, ?40\]/.test(code) === (mode === "development"));
	check(`bundler: ?debug in ${name}`, code.includes("import.meta.url"));
	check(`bundler: the transpiler in ${name}`, /\beval\(/.test(code) === !option);
}
check("bundler: the inspector isn't left beside a bundle of the production mode", !fs.existsSync(path.join(out, "lilact.inspector.min.js")));
check("bundler: --runtime makes it smaller", sizes["production--runtime"] < sizes.production * .65);

// Emotion is only included once
fs.writeFileSync(path.join(out, "styles.jsx"), `import { css as own } from "@emotion/css"; import { emotion } from "lilact"; import * as all from "@emotion/css";\nglobalThis.checked = [own === emotion.css, all.cx === emotion.cx, own({ color: "red" }) === emotion.css("color:red;"), Object.values(all).every(Boolean)];`);
for (const option of ["", "--runtime"]) {
	execFileSync(process.execPath, ["bin/bundle.cjs", "--entry", `${out}/styles.jsx`, "--mode", "production", "--name", `styles${option}`, "--minify", "--out", out, ...option ? [option] : []], { cwd: project, stdio: "pipe" });
	check(`bundler: @emotion/css is the one of Lilact ${option}`, execFileSync(process.execPath, ["--input-type=module", "-e", `await import(${JSON.stringify(path.join(out, `styles${option}.js`))}); console.log(checked.join());`], { encoding: "utf8" }).trim() === "true,true,true,true" && read(`styles${option}.js`).length - sizes[`production${option}`] < 4000);
}

// TypeScript
fs.writeFileSync(path.join(out, "types.ts"), `export type Size = "s" | "m"; export interface Props { size: Size; title?: string }`);
fs.writeFileSync(path.join(out, "Box.tsx"), `import type { Props } from "./types"; export enum Color { Red = 7 } export const Box = ({ size, title }: Props) => <p title={title}>{size as string}</p>;`);
fs.writeFileSync(path.join(out, "app.tsx"), `import { render } from "lilact"; import { Box, Color } from "./Box"; import { Props } from "./types";\nconst props: Props = { size: "s" };\nrender(<><Box {...props}/><Box size="l"/>{Color.Red}</>, "#app");`);
const { stderr, status } = spawnSync(process.execPath, ["bin/bundle.cjs", "--entry", `${out}/app.tsx`, "--mode", "production", "--name", "app", "--out", out], { cwd: project, encoding: "utf8" });
check("bundler: a TypeScript file", status === 0 && read("app.js").includes(" = 7") && !read("app.js").includes("interface Props"));
check("bundler: its type errors", stderr.includes(`Type '"l"' is not assignable to type 'Size'.`) && stderr.includes("app.tsx:3:") && stderr.match(/\w+\.tsx?:\d+/g).length === 1);

// the libraries of React
fs.writeFileSync(path.join(out, "react.jsx"), `import React, { useState } from "react"; import { createRoot } from "react-dom/client"; import { jsx } from "react/jsx-runtime"; import { useAtom } from "jotai"; import { PropTypes } from "lilact";
	createRoot(document.body).render(<><b/>{jsx("i", {})}</>);`);
execFileSync(process.execPath, ["bin/bundle.cjs", "--entry", `${out}/react.jsx`, "--name", "react", "--react", "--runtime", "--out", out], { cwd: project, stdio: "pipe" });
check("bundler: --react", read("react.js").includes("transitional.element") && !/node_modules\/react\b/.test(read("react.js")));
check("bundler: --react has one copy of Lilact", read("react.js").match(/Symbol\.for\(\s*`LILACT:/g).length === 1);

// the names before 1.1. the development ones only have the switch in addition.
for (const [older, name] of [["lilact.development.js", "lilact.js"], ["lilact.development.min.js", "lilact.min.js"], ["lilact.production.min.js", "lilact.min.js"]]) {
	const code = read(`../../dist/${older}`);
	check(`dist: ${older}`, switchesOn(code) === older.includes("development") && code.replace(/ globalThis\.LILACT_DEBUG === .*/, "") === read(`../../dist/${name}`));
}

const exportsOf = file => [...read(`../../dist/${file}`).match(/export\s*\{([^}]*)\};?\s*\/\/# source/)[1].matchAll(/(\w+)\s*(?:,|$)/g)].map(x => x[1]).sort().join();
check("dist: lilact.runtime.min.js exports the same names", exportsOf("lilact.runtime.min.js") === exportsOf("lilact.min.js"));

// What a page has to load, in bytes. If one of them is above its limit, look for the reason first, and only then raise the limit.
for (const [file, limit] of Object.entries({ "lilact.min.js": 74500, "lilact.runtime.min.js": 48800, "lilact.react.min.js": 6600, "lilact.server.min.js": 5200, "lilact.inspector.min.js": 9900 })) {
	const size = zlib.gzipSync(read(`../../dist/${file}`), { level: 9 }).length;
	check(`dist: ${file} is not larger than ${limit / 1000} KB with gzip`, size <= limit, `it has ${size} bytes`);
}

// The command line tools
const transpiled = path.join(out, "transpiled");
const useTool = (tool, ...args) => execFileSync(process.execPath, [`bin/${tool}.js`, ...args], { cwd: project, stdio: "pipe" });
fs.mkdirSync(path.join(out, "sources/inner"), { recursive: true });
fs.writeFileSync(path.join(out, "sources/a.jsx"), "export const a = <p/>; // note\n");
fs.writeFileSync(path.join(out, "sources/inner/b.ts"), "export const b: number = 1;\n");
for (let i = 0; i < 2; i++) { // the second time replaces the files
	useTool("transpile-dir", "--inDir", `${out}/sources`, "--outDir", transpiled, "--discardComments", "--factory", "h");
	useTool("transpile", `${out}/sources/a.jsx`, `${out}/sources/inner/b.ts`, "--out", `${transpiled}/both.js`, "--isDebug");
}
const [a, b, both] = ["a.js", "inner/b.js", "both.js"].map(x => read(`transpiled/${x}`));
check("transpile-dir: the files and the options", /^export const a =\s+h\( "p", \{\s+\} \);\s*$/.test(a) && /^export const b\s+= 1;\s*$/.test(b));
check("transpile: several files in one", both.match(/export const/g).length === 2 && both.includes("// note") && both.match(/sourceMappingURL/g).length === 2);

// Where there is no page, it can be imported, and gives an error when something is drawn.
fs.writeFileSync(path.join(out, "node.mjs"), `import Lilact, { emotion } from "../../dist/lilact.min.js"; import "../../dist/lilact.runtime.min.js";
	let message; try { Lilact.render(Lilact.createElement("p"), "#app"); } catch (e) { message = e.message; }
	console.log(JSON.stringify([typeof document, emotion.css({ color: "red" }) === emotion.css("color:red;"), Lilact.transpileJSX("<p/>").includes("createComponent"), message]));`);
const inNode = spawnSync(process.execPath, [path.join(out, "node.mjs")], { cwd: project, encoding: "utf8" });
check("dist: it can be imported in Node", inNode.stdout.trim() === `["undefined",true,true,"Lilact can only draw in a page, and there is no document here. To draw on a server, use renderToString of lilact/server."]`, inNode.stderr.slice(-300));

const { version } = JSON.parse(fs.readFileSync(path.join(project, "package.json"), "utf8"));
check("dist: the version is the one of package.json", ["lilact.js", "lilact.min.js", "lilact.runtime.min.js"].every(x => read(`../../dist/${x}`).includes(`VERSION:${x === "lilact.js" ? " " : ""}"${version}"`)));
