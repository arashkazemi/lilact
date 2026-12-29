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
import fg from "fast-glob";
import { fileURLToPath } from "url";
import { transpileJSX } from "../src/jsx.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, "..");

const outDir = path.resolve(projectRoot, ".tmp");

const files = await fg(["src/**/*.jsx", "src/**/*.js"], {
  cwd: projectRoot,
  onlyFiles: true,
});

await Promise.all(
  files.map(async (rel) => {
    const inPath = path.resolve(projectRoot, rel);

    const outRel = rel; //.replace(/\.(jsx|js)$/i, ".js");
    const outPath = path.resolve(outDir, outRel);

    await fs.promises.mkdir(path.dirname(outPath), { recursive: true });

    const source = await fs.promises.readFile(inPath, "utf8");

    const compiled = transpileJSX(source, {
      path: inPath,
      appendSourcemap: true,
    });

    await fs.promises.writeFile(outPath, compiled, "utf8");
  })
);

console.log("Preprocessing done.");
