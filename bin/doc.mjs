#!/usr/bin/env node
/*
	The command of lilact-doc. Some package managers, like pnpm, only give the commands of what is installed directly.
*/

await import(new URL("../bin/lilact-doc.js", import.meta.resolve("lilact-doc")));
