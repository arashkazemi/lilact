/* Checks types/lilact.d.ts by tsc, and that Lilact's own checker agrees with it: node test/types.mjs */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import esbuild from "esbuild";
import { fileURLToPath } from "node:url";
import { parseTypeScript } from "../src/typescript.js";
import { findTypeErrors, lilactTypes } from "../src/typecheck.js";
import { found, missed, other, codeOf } from "./mistakes.js";

const ts = createRequire(import.meta.url)("typescript");
const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "types.tsx");

const options = {
	strict: true, noEmit: true, jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler, allowImportingTsExtensions: true, types: [],
};

function check(name, errors)
{
	console.log(`${errors.length ? "FAIL" : "pass"}  ${name}`);
	for (const x of errors.slice(0, 20)) console.log("      " + x);
	if (errors.length) process.exitCode = 1;
}

// The errors of tsc, as { line, message }. The files that are not on the disk can be given too.
function compile(file, virtual = {})
{
	const host = ts.createCompilerHost(options);
	const { fileExists, readFile, getSourceFile } = host;
	host.fileExists = path => path in virtual || fileExists(path);
	host.readFile = path => virtual[path] ?? readFile(path);
	host.getSourceFile = (path, version) => path in virtual ? ts.createSourceFile(path, virtual[path], version, true) : getSourceFile(path, version);

	return ts.getPreEmitDiagnostics(ts.createProgram([file], options, host)).map(({ file, start, messageText }) => ({
		line: file ? file.getLineAndCharacterOfPosition(start).line + 1 : 0,
		message: ts.flattenDiagnosticMessageText(messageText, " "),
	}));
}

// What remains of the TypeScript code should be the same program that esbuild makes.
{
	const code = fs.readFileSync(path.join(path.dirname(file), "files/syntax.tsx"), "utf8");
	const clean = code => esbuild.transformSync(code, { loader: "tsx", jsx: "preserve", minifySyntax: true, target: "esnext" }).code.split("\n");
	let result = [], error;

	try {
		result = clean(parseTypeScript(code, (message, at) => { throw new Error(`${message} at line ${code.slice(0, at).split("\n").length}`); }).js);
	}
	catch (e) { error = e.message; }

	const expected = clean(code);
	const at = expected.findIndex((x, i) => x !== result[i]);
	check("the syntax of TypeScript", error ? [error] : at === -1 && result.length === expected.length ? [] : [`line ${at + 1} of the result: ${result.slice(at, at + 3).join(" ")}`, `esbuild: ${expected.slice(at, at + 3).join(" ")}`]);
}

const text = ({ line, message }) => `${line} ${message}`;
check("types: tsc", compile(file).map(text));
check("types: lilact/react", compile(path.join(path.dirname(file), "types-react.tsx")).map(text));

const load = from => from === "lilact" ? { path: from, tree: lilactTypes() } : from === "./other.ts" ? { path: from, tree: parseTypeScript(other) } : undefined;
const isGlobal = name => name in globalThis || ["document", "window"].includes(name);
const errorsOf = code => findTypeErrors(file, code, parseTypeScript(code), { load, isGlobal }).map(x => ({ line: x.lineNumber + 1, message: x.message }));

const code = fs.readFileSync(file, "utf8");
check("types: no false alarm by checkTypes", errorsOf(code).map(text));

const expected = code.split("\n").filter(x => /@ts-expect-error(?! for tsc only)/.test(x)).length;
const count = errorsOf(code.replaceAll("@ts-expect-error", "")).length;
check("types: the same mistakes are found by checkTypes", count >= expected - 1 ? [] : [`${count} of ${expected}`]);

// what the README says
const directory = path.dirname(file);
for (const [is_found, list] of [[true, found], [false, missed]]) for (const [title, part] of Object.entries(list)) {
	const code = codeOf(part), lines = code.split("\n");
	const marked = lines.flatMap((x, i) => x.endsWith("//!") ? [i + 1] : []);
	const reported = errorsOf(code), sample = path.join(directory, "sample.tsx");
	const compiled = compile(sample, { [sample]: code, [path.join(directory, "other.ts")]: other });
	const linesOf = errors => new Set(errors.map(x => x.line));
	const wanted = is_found ? marked : [];

	check(`checkTypes: ${title}${is_found ? "" : " (silent)"}`, [
		...wanted.filter(x => !linesOf(reported).has(x)).map(x => `missed: ${lines[x - 1]}`),
		...reported.filter(x => !wanted.includes(x.line)).map(x => `unexpected: ${text(x)}`),
		...marked.filter(x => !linesOf(compiled).has(x)).map(x => `it is right for tsc: ${lines[x - 1]}`),
		...compiled.filter(x => !marked.includes(x.line)).map(x => `it is wrong for tsc: ${text(x)}`),
	]);
}
