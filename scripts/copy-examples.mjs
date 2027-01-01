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

// The examples have a copy of Lilact, and the documentation has a copy of the examples.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [dist, examples, target] = ["dist", "examples", "docs/static"].map(x => path.join(project, x));

for (const name of ["lilact.min.js", "lilact.min.js.map", "lilact.inspector.min.js"]) {
  fs.copyFileSync(path.join(dist, name), path.join(examples, name));
}

fs.rmSync(target, { recursive: true, force: true }); // the files that don't exist anymore
fs.cpSync(examples, target, { recursive: true });

// The older addresses of the documentation lead to the new ones. GitHub Pages shows this file for them.
fs.copyFileSync(path.join(project, "scripts/404.html"), path.join(project, "docs/404.html"));
