const fs = require("fs");
const path = require("path");
const { transpileJSX } = require("../src/jsx.js");
const { parseTypeScript } = require("../src/typescript.js");
const { findTypeErrors, lilactTypes } = require("../src/typecheck.js");

const EMOTION = "cache, css, cx, flush, getRegisteredStyles, hydrate, injectGlobal, keyframes, merge, sheet";

const isTypeScript = file => /\.tsx?$/.test(file) && !/\.d\.ts$/.test(file);

// Checks the types of the TypeScript files of the bundle, as esbuild messages. The files are kept as { code, tree }.
function checkFiles(files) {
  const types = new Map; // the files that are imported only for their types

  const load = (from, importer) => {
    if (from === "lilact") return { path: from, tree: lilactTypes() };
    if (!/^\.{0,2}\//.test(from)) return;
    const base = path.resolve(path.dirname(importer), from);

    for (const file of [base, base + ".tsx", base + ".ts", path.join(base, "index.tsx"), path.join(base, "index.ts")]) {
      if (files.has(file)) return { path: file, tree: files.get(file).tree };
      if (!isTypeScript(file) || !fs.existsSync(file)) continue;
      if (!types.has(file)) types.set(file, parseTypeScript(fs.readFileSync(file, "utf8"), () => {}));
      return { path: file, tree: types.get(file) };
    }
  };

  return [...files].flatMap(([file, { code, tree }]) =>
    findTypeErrors(file, code, tree, { load }).map(({ message, lineNumber, columnNumber }) => ({
      text: message,
      location: { file: path.relative(process.cwd(), file), line: lineNumber + 1, column: columnNumber, lineText: code.split("\n")[lineNumber] },
    }))
  );
}

function createLilactJsxPlugin({ mode, factory }) {
  const DEBUG = mode !== "production";
  const root = build => build.initialOptions.absWorkingDir ?? process.cwd();

  return {
    name: "lilact-transpile-jsx",
    setup(build) {
      const files = new Map;

      // Emotion is already in Lilact. What the packages import is their own one
      build.onResolve({ filter: /^@emotion\/css$/ }, ({ importer, namespace }) =>
        namespace === "file" && !/[\\/]node_modules[\\/]/.test(importer) ? { path: "@emotion/css", namespace: "lilact-emotion" } : undefined);
      build.onLoad({ filter: /.*/, namespace: "lilact-emotion" }, () => ({
        contents: `import { emotion } from "lilact"; export const { ${EMOTION} } = emotion;`,
        resolveDir: root(build),
      }));

      build.onStart(() => files.clear());

      build.onLoad({ filter: /\.(jsx|tsx?)$/, namespace: "file" }, async (args) => {
        const source = await fs.promises.readFile(args.path, "utf8");
        const meta = {};

        const out = transpileJSX(source, {
          path: args.path,
          appendSourcemap: DEBUG,
          logErrors: true,
          // where each element is written, for the inspector. As with --hot, the path is the one in the project.
          addLocationProp: DEBUG && build.initialOptions.platform !== "node" && path.relative(root(build), args.path).split(path.sep).join("/"),
          ...factory && { factory },
          meta
        });

        if (meta.tree && !args.path.includes("node_modules")) files.set(args.path, { code: source, tree: meta.tree });

        return { contents: out, loader: "js", resolveDir: path.dirname(args.path) };
      });

      // a type error doesn't stop the build, as the types are not used when the code runs
      build.onEnd(async () => {
        const messages = checkFiles(files);
        if (messages.length) console.error((await build.esbuild.formatMessages(messages, { kind: "warning", color: Boolean(process.stderr.isTTY) })).join(""));
      });
    },
  };
}

module.exports = { createLilactJsxPlugin };
