import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { join } from "node:path";
import { hash } from "bcryptjs";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { atomic, readRelease, storeRelease } from "@cdc/delivery";
import { init, login, api, preview } from "./helpers.mjs";
import { publishDue } from "../apps/api/worker.ts";
import { createControl } from "../apps/emergency/control.ts";
test("separate withdrawal control checks current operator, signed-out routes, rollback and outage", async (t) => {
  const { request, pool, root, close } = await init();
  let closed = false;
  t.after(async () => {
    if (!closed) await close();
  });
  const host = await preview(t, root);
  const staff = await login(request, "staff"),
    lead = await login(request, "leadership");
  const img = await sharp({
    create: { width: 100, height: 100, channels: 3, background: "blue" },
  })
    .png()
    .toBuffer();
  const upload = await request("/assets/posts/summer", {
    method: "POST",
    headers: {
      cookie: staff,
      origin: "http://localhost:3200",
      "content-type": "application/octet-stream",
    },
    body: img,
  });
  const { id: asset } = await upload.json();
  await api(request, staff, "/assets/" + asset + "/clear", {
    reference: "TEST",
  });
  const draft = await api(request, staff, "/changes", {
    section: "posts",
    key: "summer",
    data: {
      asset,
      company: "Orbit Works",
      programme: "Summer intake",
      alt: "Summer class",
    },
  });
  const url = "/changes/" + (await draft.json()).id + "/";
  await api(request, staff, url + "submit", { version: 1 });
  await api(request, lead, url + "review", {
    version: 1,
    decision: "approve",
    immediate: true,
  });
  await publishDue(pool, root);
  const before = await readRelease(root),
    poster = before.posts.find((p) => p.id === "summer");
  for (const f of [poster.original, poster.thumb])
    assert.equal((await fetch(host + "/media/" + f)).status, 200);
  await close();
  closed = true;
  const config = join(root, "test-operators.json"),
    password = randomUUID(),
    operator = { role: "leadership", hash: await hash(password, 4) };
  await atomic(config, { manager: operator });
  const origin = "http://localhost:3300",
    control = createControl({
      root,
      config,
      origin,
      publicOrigin: host,
    }).listen(0, "127.0.0.1");
  await once(control, "listening");
  t.after(() => control.close());
  const post = (path, data) =>
    fetch("http://127.0.0.1:" + control.address().port + path, {
      method: "POST",
      headers: {
        origin,
        "content-type": "application/json",
        authorization:
          "Basic " + Buffer.from("manager:" + password).toString("base64"),
      },
      body: JSON.stringify(data),
    });
  const input = {
    group: "posts",
    key: "summer",
    reason: "Permission withdrawn",
  };
  const start = performance.now();
  const r = await post("/withdrawals", input);
  assert.equal(r.status, 200);
  const result = await r.json();
  assert.equal(result.verified, true);
  assert.equal(
    (await (await post("/withdrawals", input)).json()).id,
    result.id,
  );
  assert.equal((await post("/restorations", {})).status, 404);
  await storeRelease(root, { ...before, id: "rollback" });
  for (const f of [poster.original, poster.thumb])
    assert.equal((await fetch(host + "/media/" + f)).status, 404);
  assert.doesNotMatch(await (await fetch(host)).text(), /Summer intake/);
  assert.match(await (await fetch(host)).text(), /Design Engineering/);
  const elapsed = performance.now() - start;
  assert.ok(elapsed < 60000);
  t.diagnostic(
    "Signed-out outage check including rollback " +
      Math.round(elapsed) +
      " ms locally",
  );
  await atomic(config, {});
  assert.equal(
    (await post("/withdrawals", { ...input, key: "orbit-energy" })).status,
    401,
  );
});
