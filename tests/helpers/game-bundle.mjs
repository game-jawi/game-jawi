// jsdom cannot execute ES module scripts, and the production game now uses
// real code splitting (vendor + lazy Masjid3D chunks). This helper rewrites
// the built module graph into equivalent classic scripts for jsdom:
// each chunk is wrapped in an IIFE that publishes its exports on
// window.__chunks, static imports become destructuring, dynamic imports
// resolve to the already-wrapped chunk namespace, and import.meta.url is
// replaced with the page URL. Assertions in the suites are unchanged.
import { existsSync, readFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const distDir = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "dist");

function readChunk(file) {
  const candidates = [join(distDir, file), join(distDir, "assets", file)];
  for (const p of candidates) if (existsSync(p)) return readFileSync(p, "utf8");
  throw new Error(`chunk not found in dist: ${file}`);
}

function parseBindings(list) {
  return list
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = s.match(/^([\w$]+)(?:\s+as\s+([\w$]+))?$/);
      if (!m) throw new Error(`unsupported binding: ${s}`);
      return { local: m[1], alias: m[2] ?? m[1] };
    });
}

const chunkKey = (file) => file.replace(/[^A-Za-z0-9_$]/g, "_");

function transformModule(code, file, seen, order) {
  // Recurse into static chunk imports first so dependencies run earlier.
  const deps = [];
  code = code.replace(/import\s*\{([^}]+)\}\s*from\s*["']\.\/([^"']+)["'];?/g, (_m, list, dep) => {
    deps.push(dep);
    const parts = parseBindings(list).map(({ local, alias }) => (local === alias ? local : `${local}:${alias}`));
    return `const{${parts.join(",")}}=window.__chunks[${JSON.stringify(chunkKey(dep))}];`;
  });
  code = code.replace(/import\s*["']\.\/([^"']+)["'];?/g, (_m, dep) => {
    deps.push(dep);
    return "";
  });
  for (const dep of deps) {
    if (!seen.has(dep)) {
      seen.add(dep);
      order.push(transformModule(readChunk(dep), dep, seen, order));
    }
  }
  // Dynamic imports resolve to wrapped chunk namespaces (loaded eagerly in
  // the test bundle; production still loads them lazily).
  code = code.replace(/import\(\s*["']\.\/([^"']+)["']\s*\)/g, (_m, dep) => {
    if (!seen.has(dep)) {
      seen.add(dep);
      order.push(transformModule(readChunk(dep), dep, seen, order));
    }
    return `window.__loadChunk(${JSON.stringify(chunkKey(dep))})`;
  });
  code = code.replace(/import\.meta\.url/g, "window.location.href");
  let exportsAssign = "";
  code = code.replace(/export\s*\{([^}]+)\};?/g, (_m, list) => {
    const parts = parseBindings(list).map(({ local, alias }) => `${alias}:${local}`);
    exportsAssign = `window.__chunks[${JSON.stringify(chunkKey(file))}]={${parts.join(",")}};`;
    return "";
  });
  return `(function(){"use strict";${code}\n${exportsAssign}})();`;
}

export function loadGameHtml() {
  let html = readFileSync(join(distDir, "game.html"), "utf8");
  const startTag = '<script type="module" crossorigin>';
  const si = html.indexOf(startTag);
  if (si < 0) return html;
  const bodyEnd = html.lastIndexOf("</body>");
  const endTag = html.lastIndexOf("</script>", bodyEnd);
  const entryCode = html.slice(si + startTag.length, endTag);
  const order = [];
  const entry = transformModule(entryCode, "game-entry", new Set(), order);
  const bundle =
    `window.__chunks={};window.__loadChunk=(k)=>Promise.resolve(window.__chunks[k]);\n` +
    [...order, entry].join("\n");
  html = html.slice(0, si) + html.slice(endTag + "</script>".length);
  html = html.replace("</body>", () => `<script>${bundle}<\/script></body>`);
  return html;
}
