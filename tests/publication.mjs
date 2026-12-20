import { test } from "node:test";
import assert from "node:assert/strict";
import { init, api, login } from "./helpers.mjs";
import { publishDue } from "../apps/api/worker.ts";
import { readRelease } from "@cdc/delivery";
test("exact notice review, postponed schedule, concurrent workers and edit after approval", async (t) => {
  const { pool, root, request, close } = await init();
  t.after(close);
  const student = await login(request, "student"),
    staff = await login(request, "staff"),
    admin = await login(request, "admin");
  const data = {
    title: "Interview workshop",
    href: "https://www.rgipt.ac.in/",
    expires: new Date(Date.now() + 86400000).toISOString(),
  };
  const draft = { section: "notices", key: "workshop", data };
  const r = await api(request, student, "/changes", draft);
  const { id } = await r.json();
  const send = (actor, action, body = {}) =>
    api(request, actor, "/changes/" + id + "/" + action, {
      version: 1,
      ...body,
    });
  assert.equal((await send(student, "submit")).status, 200);
  assert.equal(
    (
      await send(staff, "review", {
        decision: "return",
        comment: "Please check",
      })
    ).status,
    200,
  );
  assert.equal((await send(student, "edit", { data })).status, 200);
  assert.equal((await send(student, "submit")).status, 409);
  assert.equal((await send(student, "submit", { version: 2 })).status, 200);
  const future = new Date(Date.now() + 120000).toISOString();
  assert.equal(
    (
      await send(staff, "review", {
        decision: "approve",
        version: 2,
        earliest: future,
      })
    ).status,
    200,
  );
  assert.equal((await send(admin, "release", { version: 2 })).status, 409);
  assert.equal(
    (await send(admin, "release", { version: 2, at: future })).status,
    200,
  );
  const later = new Date(Date.now() + 240000);
  assert.equal(
    (await send(admin, "release", { version: 2, at: later.toISOString() }))
      .status,
    200,
  );
  await publishDue(pool, root, new Date(future));
  assert.equal((await readRelease(root)).notices.length, 0);
  await Promise.all([
    publishDue(pool, root, later),
    publishDue(pool, root, later),
  ]);
  assert.equal((await readRelease(root)).notices[0].title, data.title);
  assert.equal((await pool.query("select * from releases")).rowCount, 1);
  const second = await api(request, student, "/changes", draft);
  const path = "/changes/" + (await second.json()).id + "/";
  for (const [actor, action, details] of [
    [student, "submit", {}],
    [staff, "review", { decision: "approve", immediate: true }],
    [student, "edit", { data: { ...data, title: "private" } }],
  ])
    assert.equal(
      (await api(request, actor, path + action, { version: 1, ...details }))
        .status,
      200,
    );
  await publishDue(pool, root);
  assert.equal((await readRelease(root)).notices[0].title, data.title);
});
test("inbox edits need leadership and cannot use the notice route", async (t) => {
  const { request, close } = await init();
  t.after(close);
  const staff = await login(request, "staff");
  for (const section of ["notices", "contact"]) {
    const { id } = await (
      await api(request, staff, "/changes", {
        section,
        key: "inbox",
        data: { title: "Contact", email: "test@example.org" },
      })
    ).json();
    const path = "/changes/" + id + "/";
    assert.equal(
      (await api(request, staff, path + "submit", { version: 1 })).status,
      section === "notices" ? 422 : 200,
    );
    assert.equal(
      (
        await api(request, staff, path + "review", {
          version: 1,
          decision: "approve",
        })
      ).status,
      403,
    );
  }
});

test("missed workshop deadlines expire or require manual confirmation", async (t) => {
  const { request, pool, root, close } = await init();
  t.after(close);
  const staff = await login(request, "staff"),
    admin = await login(request, "admin");
  const now = Date.now();
  for (const [key, ms] of [
    ["expired", 30000],
    ["held", 300000],
  ]) {
    const data = {
      title: key,
      href: "https://rgipt.ac.in",
      expires: new Date(now + ms).toISOString(),
    };
    const { id } = await (
      await api(request, staff, "/changes", { section: "notices", key, data })
    ).json();
    const path = "/changes/" + id + "/";
    await api(request, staff, path + "submit", { version: 1 });
    await api(request, staff, path + "review", {
      version: 1,
      decision: "approve",
      immediate: true,
    });
    await publishDue(pool, root, new Date(now + 70000));
    assert.equal(
      (await pool.query("select state from changes where id=$1", [id])).rows[0]
        .state,
      key,
    );
    assert.equal((await readRelease(root)).notices.length, 0);
    if (key === "held") {
      assert.equal(
        (await api(request, admin, path + "release", { version: 1 })).status,
        200,
      );
      await publishDue(pool, root);
      assert.equal((await readRelease(root)).notices.length, 1);
    }
  }
});

test("admin may postpone a leadership release and never bypass its earliest time", async (t) => {
  const { pool, root, request, close } = await init();
  t.after(close);
  const admin = await login(request, "admin"),
    lead = await login(request, "leadership");
  const { id } = await (
    await api(request, admin, "/changes", {
      section: "contact",
      key: "main",
      data: { title: "Recruiters", email: "inbox@example.org" },
    })
  ).json();
  const path = "/changes/" + id + "/";
  const earliest = new Date(Date.now() + 120000).toISOString(),
    later = new Date(Date.now() + 420000);
  await api(request, admin, path + "submit", { version: 1 });
  assert.equal(
    (
      await api(request, lead, path + "review", {
        version: 1,
        earliest,
        decision: "approve",
        at: earliest,
      })
    ).status,
    200,
  );
  assert.equal(
    (await api(request, admin, path + "release", { version: 1 })).status,
    409,
  );
  assert.equal(
    (
      await api(request, admin, path + "release", {
        version: 1,
        at: later.toISOString(),
      })
    ).status,
    200,
  );
  assert.equal(await publishDue(pool, root, new Date(earliest)), false);
  assert.equal(await publishDue(pool, root, later), true);
  assert.equal((await readRelease(root)).inboxes[0].email, "inbox@example.org");
});
