// Run from the repository root. The public and emergency processes never load local.env.
import { spawn } from "node:child_process";
const children = new Set();
let stopping = false;
function start(name, args, cwd = ".") {
  const child = spawn(process.execPath, args, { cwd, stdio: "inherit" });
  children.add(child);
  child.once("exit", (code) => {
    children.delete(child);
    if (!stopping)
      console.error(name, "exited", code, "Other services remain independent.");
  });
}
start(
  "Preview",
  [
    "../../node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "3100",
  ],
  "apps/preview",
);
start("Emergency control", [
  "--experimental-strip-types",
  "apps/emergency/start.ts",
]);
for (const f of ["start", "run-worker"])
  start(f, [
    "--env-file=.cdc-dev/local.env",
    "--experimental-strip-types",
    "apps/api/" + f + ".ts",
  ]);
for (const signal of ["SIGINT", "SIGTERM"])
  process.once(signal, () => {
    stopping = true;
    for (const child of children) child.kill(signal);
  });
