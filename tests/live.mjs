import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { init, preview, api, login } from "./helpers.mjs";
import { publishDue, verifyLatest } from "../apps/api/worker.ts";
test("reviewed notice appears on an already running Next server without a rebuild", async (t) => {
  const { request, pool, root, close } = await init();
  t.after(close);
  const origin = await preview(t, root);
  const html = async () => (await fetch(origin)).text();
  const staff = await login(request, "staff"),
    student = await login(request, "student");
  const data = {
    title: "Practice interviews",
    body: "Bring your questions",
    href: "https://rgipt.ac.in/",
    expires: new Date(Date.now() + 3600000).toISOString(),
  };
  const { id } = await (
    await api(request, student, "/changes", {
      section: "notices",
      key: "practice",
      data,
    })
  ).json();
  const path = "/changes/" + id + "/";
  assert.equal(
    (await api(request, student, path + "submit", { version: 1 })).status,
    200,
  );
  assert.doesNotMatch(await html(), /Practice interviews/);
  const start = performance.now();
  const review = {
    version: 1,
    decision: "approve",
    immediate: true,
    operation: randomUUID(),
  };
  const a = await api(request, staff, path + "review", review);
  assert.equal(a.status, 200);
  assert.deepEqual(
    await a.json(),
    await (await api(request, staff, path + "review", review)).json(),
  );
  assert.equal(await publishDue(pool, root), true);
  await verifyLatest(pool, root, origin);
  assert.match(await html(), /Practice interviews/);
  const elapsed = performance.now() - start;
  assert.ok(elapsed < 60000);
  assert.equal(
    (await pool.query("select id from releases where verified is not null"))
      .rowCount,
    1,
  );
  t.diagnostic(
    "Approval to verified HTML and JSON " + Math.round(elapsed) + " ms locally",
  );
});

import { workspace } from "./helpers.mjs";
import { withdraw } from "@cdc/delivery";
test("visibility changes survive alternate responses and do not promote the remaining officer's phone", async (t) => {
  const { root, release } = await workspace(t);
  const origin = await preview(t, root);
  const responses = async () =>
    Promise.all(
      [["/"], ["/", { RSC: "1" }], ["/release"]].map(async ([path, headers]) =>
        (await fetch(origin + path, { headers })).text(),
      ),
    );
  await release("people", "faculty", {
    name: "Faculty Alpha",
    email: "faculty@example.org",
    phone: "+91 9000000002",
  });
  await release("people", "second", {
    name: "Faculty Beta",
    phone: "+91 9000000003",
  });
  const assignment = {
    campus: "Bengaluru",
    role: "Vice-Chairperson",
    mailbox: "office@example.org",
  };
  await release("team", "primary", { ...assignment, person: "faculty" });
  await release("team", "secondary", {
    ...assignment,
    person: "second",
    phoneMode: "show",
  });
  for (const page of await responses()) {
    assert.doesNotMatch(page, /9000000002/);
    assert.match(page, /9000000003/);
  }
  await withdraw(root, "people", "second", "phone");
  for (const page of await responses()) {
    assert.doesNotMatch(page, /900000000[23]/);
    assert.match(page, /Faculty Beta/);
  }
  await release("team", "secondary", { retire: true });
  for (const page of await responses()) {
    assert.doesNotMatch(page, /900000000[23]|Faculty Beta/);
    assert.match(page, /Faculty Alpha/);
    assert.match(page, /office@example.org/);
  }
});
