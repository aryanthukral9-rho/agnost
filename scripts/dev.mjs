// Runs the Express backend (:8787) and Vite dev server (:5173) together with one
// `npm run dev`, using only Node's built-in child_process — no extra dependency.
// Both processes are launched via `node` directly (no shell) so paths with spaces
// (e.g. C:\Program Files\nodejs) are handled correctly on Windows.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import process from "node:process";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const node = process.execPath;
const viteBin = path.join(ROOT, "node_modules", "vite", "bin", "vite.js");

function run(name, args, color) {
  const child = spawn(node, args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
  const tag = `\x1b[${color}m[${name}]\x1b[0m`;
  const pipe = (stream, out) => {
    stream.setEncoding("utf8");
    let buf = "";
    stream.on("data", (chunk) => {
      buf += chunk;
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) out.write(`${tag} ${line}\n`);
    });
  };
  pipe(child.stdout, process.stdout);
  pipe(child.stderr, process.stderr);
  child.on("exit", (code) => {
    process.stdout.write(`${tag} exited with code ${code}\n`);
    shutdown();
  });
  return child;
}

let children = [];
let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const c of children) {
    try {
      c.kill();
    } catch {}
  }
  process.exit(0);
}

children = [
  run("server", [path.join(ROOT, "server", "index.mjs")], "36"),
  run("vite", [viteBin], "35"),
];

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
