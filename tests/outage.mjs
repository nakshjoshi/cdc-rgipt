import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { fixture } from "../scripts/fixture.mjs";
import { withdraw } from "../packages/delivery/index.ts";

const dir = await mkdtemp(join(tmpdir(), "cdc-outage-"));
await fixture(dir);
const origin = "http://127.0.0.1:3197";
const child = spawn(
  process.execPath,
  [
    "../../node_modules/next/dist/bin/next",
    "start",
    "-H",
    "127.0.0.1",
    "-p",
    "3197",
  ],
  {
    cwd: "apps/preview",
    env: { ...process.env, CDC_ROOT: dir },
    stdio: ["ignore", "pipe", "inherit"],
  },
);
try {
  await new Promise((ok, fail) => {
    const timer = setTimeout(
      () => fail(Error("Preview failed to start")),
      15000,
    );
    child.stdout.on("data", (chunk) => {
      if (/ready/i.test(chunk)) {
        clearTimeout(timer);
        ok();
      }
    });
    child.on("exit", () => {
      clearTimeout(timer);
      fail(Error("Preview stopped"));
    });
  });
  async function get(url, expected = 200, headers = {}) {
    const res = await fetch(origin + url, { headers });
    assert.equal(res.status, expected, url);
    assert.match(res.headers.get("cache-control"), /no-store/);
    return res.text();
  }
  const media = async (id, status) =>
    Promise.all(
      [".jpg", "-thumb.webp"].map((ext) => get("/media/" + id + ext, status)),
    );
  const start = await get("/");
  assert.match(start, /Design Engineering/);
  assert.doesNotMatch(start, /PRIVATE/);
  await media("orbit-design", 200);
  await media("orbit-energy", 200);
  assert.equal(
    (await fetch(origin + "/release", { method: "POST" })).status,
    405,
  );
  await withdraw(dir, "posts", "orbit-design");
  const then = performance.now();
  for (const html of await Promise.all([
    get("/"),
    get("/release"),
    get("/", 200, { RSC: "1" }),
  ])) {
    assert.doesNotMatch(html, /orbit-design|Design Engineering|PRIVATE/);
    assert.match(html, /Energy Systems/);
  }
  await media("orbit-design", 404);
  await media("orbit-energy", 200);
  const elapsed = performance.now() - then;
  assert.ok(elapsed < 60000);
  console.log(
    "Verified poster, HTML, RSC, JSON and media after withdrawal in",
    elapsed.toFixed(0),
    "ms",
  );
  await withdraw(dir, "contacts", "demo", "phone");
  assert.doesNotMatch(await get("/"), /555 0101|tel:/);
  await withdraw(dir, "posts", "orbit-energy");
  assert.doesNotMatch(await get("/"), /Energy Systems|Placement highlights/);
  await media("orbit-energy", 404);
  console.log("Verified contact and last poster");
} finally {
  if (child.exitCode === null) {
    child.kill();
    await once(child, "exit");
  }
}
