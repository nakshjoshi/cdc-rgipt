import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { database, migrate, seed } from "../apps/api/db.ts";
import { createApp } from "../apps/api/server.ts";
import { fixture } from "../scripts/fixture.mjs";
import { randomBytes } from "node:crypto";
const origin = "http://localhost:3200";
const password = randomBytes(24).toString("hex");
export async function init() {
  const schema = "cdc_test_" + randomBytes(8).toString("hex"),
    admin = database();
  await admin.query("create schema " + schema);
  const pool = database(schema);
  await migrate(pool);
  await migrate(pool);
  await seed(
    pool,
    Object.fromEntries(
      ["student", "staff", "leadership", "admin"].map((u) => [u, password]),
    ),
    4,
  );
  const root = await mkdtemp(join(tmpdir(), "cdc-cms-"));
  await fixture(root);
  const server = createApp(pool, root, origin).listen(0, "127.0.0.1");
  await once(server, "listening");
  return {
    pool,
    root,
    request: (path, options) =>
      fetch(
        "http://127.0.0.1:" + server.address().port + "/api/v1" + path,
        options,
      ),
    close: async () => {
      server.close();
      await pool.end();
      await admin.query("drop schema " + schema + " cascade");
      await admin.end();
    },
  };
}
export const api = (request, cookie, path, data) =>
  request(path, {
    method: data ? "POST" : "GET",
    headers: { cookie, origin, "content-type": "application/json" },
    body: JSON.stringify(data),
  });
export async function login(request, username) {
  const r = await api(request, "", "/login", { username, password });
  if (!r.ok) throw Error(await r.text());
  return r.headers.get("set-cookie").split(";")[0];
}

export async function preview(t, root, port = 3198) {
  const origin = "http://127.0.0.1:" + port;
  const child = spawn(
    process.execPath,
    [
      "../../node_modules/next/dist/bin/next",
      "start",
      "-H",
      "127.0.0.1",
      "-p",
      String(port),
    ],
    {
      cwd: "apps/preview",
      env: { PATH: process.env.PATH, CDC_ROOT: root, NODE_ENV: "production" },
      stdio: ["ignore", "pipe", "inherit"],
    },
  );
  t.after(async () => {
    if (child.exitCode === null) {
      child.kill();
      await once(child, "exit");
    }
  });
  await new Promise((done, fail) => {
    const timer = setTimeout(
      () => fail(Error("Preview failed to start")),
      15000,
    );
    child.stdout.on("data", (chunk) => {
      if (/ready/i.test(chunk)) {
        clearTimeout(timer);
        done();
      }
    });
    child.on("exit", () => {
      clearTimeout(timer);
      fail(Error("Preview stopped"));
    });
  });
  return origin;
}
