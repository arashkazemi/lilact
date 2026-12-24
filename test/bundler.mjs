/* Checks what lilact-bundler makes in both of the modes, and that all the files in dist are the same: node test/bundler.mjs */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const out = path.join(project, ".tmp", "bundler");
const read = file => fs.readFileSync(path.resolve(out, file), "utf8");
const switchesOn = code => /LILACT_DEBUG\s*=\s*(true|!0)/.test(code);

function check(name, passed)
{
	console.log(`${passed ? "pass" : "FAIL"}  ${name}`);
	if (!passed) process.exitCode = 1;
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "main.jsx"), `import { render } from "lilact"; render(<p>Hi</p>, "#app");`);

for (const mode of ["development", "production"]) {
	execFileSync(process.execPath, ["bin/bundle.cjs", "--entry", `${out}/main.jsx`, "--mode", mode, "--name", mode, "--minify", "--out", out], { cwd: project, stdio: "pipe" });

	const code = read(`${mode}.js`);
	check(`bundler: the debug switch in ${mode}`, switchesOn(code) === (mode === "development"));
	check(`bundler: ?debug in ${mode}`, code.includes("import.meta.url"));
}

// the names before 1.1. the development ones only have the switch in addition.
for (const [older, name] of [["lilact.development.js", "lilact.js"], ["lilact.development.min.js", "lilact.min.js"], ["lilact.production.min.js", "lilact.min.js"]]) {
	const code = read(`../../dist/${older}`);
	check(`dist: ${older}`, switchesOn(code) === older.includes("development") && code.replace(/ globalThis\.LILACT_DEBUG === .*/, "") === read(`../../dist/${name}`));
}
