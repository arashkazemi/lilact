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

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { spawnSync } from "child_process";

function usage()
{
	console.error(
		"Usage:\n" +
			"  transpile-dir --inDir <dir> --outDir <dir> [Options]\n\n" +
			"Options:\n" +
			"  --inDir <dir>          The directory of the source files (required)\n" +
			"  --outDir <dir>         The directory of the transpiled files (required)\n" +
			"  --isDebug              Add the source maps\n" +
			"  --discardComments      Discard the comments\n" +
			"  --factory <func>       The factory function (default: createComponent)\n" +
			"  -h, --help             Show help\n"
	);
	process.exit(1);
}

let inDir, outDir;
const options = []; // for transpile.js
const argv = process.argv.slice(2);

for (let i = 0; i < argv.length; i++) {
	const a = argv[i];
	if (a === "--inDir") inDir = argv[++i];
	else if (a === "--outDir") outDir = argv[++i];
	else if (a === "--isDebug" || a === "--discardComments") options.push(a);
	else if (a === "--factory") options.push(a, argv[++i]);
	else usage();
}

if (!inDir || !outDir) usage();

const transpile = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "transpile.js");

for (const entry of fs.readdirSync(inDir, { recursive: true, withFileTypes: true })) {
	if (!entry.isFile() || !/(?<!\.d)\.(jsx?|tsx?)$/.test(entry.name)) continue;

	const input = path.join(entry.parentPath ?? entry.path, entry.name);
	const output = path.join(outDir, path.relative(inDir, input)).replace(/\.(jsx|tsx?)$/, ".js");

	const { status } = spawnSync(process.execPath, [transpile, input, "--out", output, ...options], { stdio: "inherit" });
	if (status !== 0) process.exit(status ?? 1);
}
