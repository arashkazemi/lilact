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

import esbuild from "esbuild";
import fs from "fs";
import path from "path";
import { minify } from "terser";
import { decode, encode } from "../src/vlq.js";

const licenseBanner = `/*!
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

--------------------------------------------------------------------------------

Lilact also includes the following libraries accessible as members of 
the Lilact object:

@emotion/css:
Copyright (c) Emotion team and other contributors
MIT License

redux:
Copyright (c) 2015-present Dan Abramov
MIT License


* MIT License Notice:

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

--------------------------------------------------------------------------------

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
`;


const { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));

// The members of the cores and the hooks have long names, and nothing outside sees them, so they are shorter in the minified files. The
// other ones stay: what is in Lilact itself, in the trees that the parser gives, in lilact/react, and the ones that AUV uses.
const read = name => fs.readFileSync(`src/${name}`, "utf8");
const seen = ["jsx.js", "typescript.js", "typecheck.js", "expscan.js", "types.jsx", "react.js", "inspector.js", "server.js"].map(read).join("\n");
const sources = fs.readdirSync("src").map(read).join("\n");
const inner = [...new Set(sources.match(/(?<=\.)[a-z]+(?:_[a-z]+)+\b/g))].filter(x => !new RegExp(`\\b${x}\\b`).test(seen)
  && !new RegExp(`\\bLilact\\.${x}\\b|["'\`]${x}["'\`]|export \\w+ ${x}\\b`).test(sources)
  && !["set_func", "last_exports"].includes(x));
const mangleProps = new RegExp(`^(?:${inner.join("|")})$`);

async function build(outfile, { entry = "lilact.jsx", isMinified = true, isRuntime = false } = {}) {
  await esbuild.build({
    entryPoints: [`.tmp/src/${entry}`],
    external: ["lilact"], // lilact/react imports it
    inject: [".tmp/src/document.js"], // for importing it where there is no page
    bundle: true,
    format: "esm",
    platform: "browser",

    outfile,
    target: "es2022",

    sourcemap: true,

    minify: isMinified,
    mangleProps: isMinified && entry.endsWith(".jsx") ? mangleProps : undefined,

    plugins: [{
      name: "replacements",
      setup(build) {
        const replace = (filter, name) => build.onResolve({ filter }, ({ resolveDir }) => ({ path: path.join(resolveDir, name) }));
        replace(/^\.\/entities\.js$/, "entities.browser.js");
        if (isRuntime) replace(/^\.\/(jsx\.js|types\.jsx|typecheck\.js|evaluate\.js)$/, "runtime.js");
      },
    }],

    loader: {
      ".js": "js",
      ".jsx": "jsx",
    },

    define: { LILACT_VERSION: JSON.stringify(version) },

    banner: {
      js: licenseBanner, // prepended to the top of the generated JS
    },
  });

  if (!isMinified) return;

  // esbuild has done most of it, but terser makes it a little smaller
  const { code, map } = await minify(fs.readFileSync(outfile, "utf8"), {
    module: true,
    ecma: 2020,
    compress: { passes: 3 },
    format: { comments: /^!/ },
    sourceMap: { content: fs.readFileSync(`${outfile}.map`, "utf8"), url: `${path.basename(outfile)}.map` },
  });
  write(outfile, code, JSON.parse(map));
}

// The hints for webpack and Vite, that the packages of the page are not theirs. They are lost when the code is minified. The first
// place after them moves in the source map, and the other ones of the line follow it.
function write(outfile, code, map)
{
  const hint = "/* webpackIgnore: true *//* @vite-ignore */";
  const index = code.search(/(?<=\bimport\()\w+\)/);

  if (index !== -1) {
    const before = code.slice(0, index).split("\n");
    const lines = map.mappings.split(";");
    const line = lines[before.length - 1].split(",");
    let column = 0;

    const i = line.findIndex(x => (column += decode(x)[0]) >= before.at(-1).length);
    if (i !== -1) {
      const [first, ...rest] = decode(line[i]);
      line[i] = encode(first + hint.length, ...rest);
    }
    lines[before.length - 1] = line.join(",");
    map.mappings = lines.join(";");
    code = code.slice(0, index) + hint + code.slice(index);
  }

  fs.writeFileSync(outfile, code);
  fs.writeFileSync(`${outfile}.map`, JSON.stringify(map));
}

// The addresses on a CDN that have the version
for (const file of ["README.md", "examples/cdn-library.html", "examples/cdn-three.html"]) {
  const text = fs.readFileSync(file, "utf8"), next = text.replace(/(?<=\blilact@)\d+\.\d+\.\d+(?=\/dist\/)/g, version);
  if (next !== text) fs.writeFileSync(file, next);
}

await build("dist/lilact.js", { isMinified: false });
await build("dist/lilact.min.js");

// For the code that is already transpiled. It doesn't have the transpiler and the type checker.
await build("dist/lilact.runtime.min.js", { isRuntime: true });

// For the libraries that import react. It imports lilact.
await build("dist/lilact.react.min.js", { entry: "react.js" });

// What draws the components on a server. It imports lilact.
await build("dist/lilact.server.min.js", { entry: "server.js" });

// The panel that shows the components of a page. It is only loaded when it is opened.
await build("dist/lilact.inspector.min.js", { entry: "inspector.js" });


// These are the same files, with the names that they had before 1.1. The debug switch is on in the development ones.
// It is written in the last line of the banner, so the source maps are still right.
const debugOn = "globalThis.LILACT_DEBUG === undefined && (globalThis.LILACT_DEBUG = true);";
const banner = licenseBanner.trimEnd();

for (const [name, source, isDebug] of [
  ["lilact.development.js", "lilact.js", true],
  ["lilact.development.min.js", "lilact.min.js", true],
  ["lilact.production.min.js", "lilact.min.js", false],
]) {
  const code = fs.readFileSync(`dist/${source}`, "utf8");
  if (!code.includes(banner)) throw new Error("The banner is not found.");
  fs.writeFileSync(`dist/${name}`, isDebug ? code.replace(banner, () => `${banner} ${debugOn}`) : code);
}
