import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readRelease,
  withdraw,
  storeRelease,
  readSnapshot,
} from "@cdc/delivery";
import { publishDue } from "../apps/api/worker.ts";
import { workspace } from "./helpers.mjs";
test("shared role assignments honour overrides and profile changes across multiple sections", async (t) => {
  const { call, release, root, student, staff, lead } = await workspace(t);
  await call(
    student,
    "/changes",
    { section: "people", key: "ada", data: { name: "Ada" } },
    403,
  );
  await release("people", "ada", {
    name: "Ada",
    phone: "+91 8000000010",
    email: "ada@example.org",
  });
  const job = {
    person: "ada",
    role: "Vice-Chairperson",
    campus: "Bengaluru",
    mailbox: "team@example.org",
  };
  await release("team", "vc", job);
  await release("jais", "chemical", {
    ...job,
    role: "Coordinator",
    department: "Chemical Engineering",
    branch: "Chemical Engineering",
    campus: "Jais",
    emailMode: "hide",
  });
  let visible = await readRelease(root);
  assert.ok(!JSON.stringify(visible).includes("8000000010"));
  assert.equal(
    visible.contacts.find((c) => c.section === "jais").email,
    undefined,
  );
  await release("team", "vc", { ...job, phoneMode: "show" });
  await release("people", "other", { name: "Other" });
  await release("jais", "chemical", {
    ...job,
    person: "other",
    role: "Coordinator",
    campus: "Jais",
  });
  visible = await readRelease(root);
  assert.equal(
    visible.contacts.find((c) => c.section === "jais").name,
    "Other",
  );
  assert.equal(
    visible.contacts.find((c) => c.section === "team").phone,
    "+91 8000000010",
  );
  assert.ok(!JSON.stringify(visible).includes("CDC-private-check"));
  await withdraw(root, "people", "ada", "phone");
  const hidden = await readRelease(root);
  assert.ok(!JSON.stringify(hidden).includes("8000000010"));
  await storeRelease(root, { ...visible, id: "reverted" });
  assert.ok(!JSON.stringify(await readRelease(root)).includes("8000000010"));
  const [event] = await call(staff, "/withdrawals");
  await call(
    staff,
    "/restorations",
    { event: event.id, reason: "Approved again" },
    403,
  );
  await call(lead, "/restorations", {
    event: event.id,
    reason: "Approved again",
  });
  assert.ok(JSON.stringify(await readRelease(root)).includes("8000000010"));
});
test("staff retire roster and retain service history without the unused profile details", async (t) => {
  const { call, staff, student, pool, release, root, draft } =
    await workspace(t);
  const path = await draft("jais", "open", { title: "Committee" }, student);
  await call(staff, path + "reassign", { version: 1, username: "staff" });
  assert.equal((await call(student, "/work")).length, 0);
  await release("people", "pat", {
    name: "Pat",
    phone: "+91 9000000010",
    email: "pat@example.org",
  });
  await release("coordinators", "rep", {
    person: "pat",
    campus: "Bengaluru",
    role: "Student coordinator",
    department: "Chemical Engineering",
    branch: "Chemical Engineering",
    from: "2025-01-01",
    until: "2099-03-31",
  });
  await release("coordinators", "rep", { retire: true });
  assert.ok(!JSON.stringify(await readRelease(root)).includes("Pat"));
  assert.ok(
    !JSON.stringify(await call(staff, "/work")).includes("pat@example.org"),
  );
  const {
    rows: [history],
  } = await pool.query("select * from service_history");
  assert.equal(history.name, "Pat");
  assert.equal(history.branch, "Chemical Engineering");
});

test("assignment pins the exact shared profile and visibility clearance", async (t) => {
  const { call, staff, lead, root, draft, release } = await workspace(t);
  await release("people", "sam", { name: "Sam" });
  const path = await draft("team", "staff", {
    person: "sam",
    role: "Officer",
    campus: "Bengaluru",
  });
  await call(staff, path + "submit", { version: 1 }, 422);
  await call(staff, path + "clearance", { version: 1, reference: "reg1" });
  await call(staff, path + "submit", { version: 1 });
  await release("people", "sam", { name: "Sam Doe" });
  await call(lead, path + "review", { decision: "approve", version: 1 }, 409);
  assert.ok(
    !(await readRelease(root)).contacts.some((c) => c.person === "sam"),
  );
});
test("worker ends expired terms without waiting for the directory to be visited", async (t) => {
  const { pool, release, root, staff, call } = await workspace(t);
  await release("people", "lee", { name: "Lee", email: "lee@example.org" });
  await release("coordinators", "lee", {
    person: "lee",
    role: "Student coordinator",
    campus: "Bengaluru",
    from: "2023-01-01",
    until: "2098-02-01",
    department: "Sciences",
    branch: "Mathematics",
  });
  const { expireTerms } = await import("../apps/api/retention.ts");
  const then = new Date("2098-02-01T18:30:01Z");
  await expireTerms(pool, then);
  await publishDue(pool, root, then);
  assert.ok(
    !(await readRelease(root)).contacts.some((c) => c.person === "lee"),
  );
  assert.doesNotMatch(
    JSON.stringify(await call(staff, "/work")),
    /lee@example/,
  );
});
test("branch names select their approved department, including identical labels", async (t) => {
  const { call, staff, release, draft } = await workspace(t);
  const choices = await call(staff, "/branches");
  assert.ok(
    choices.some(
      (x) => x.branch === "Chemical Engineering" && x.department === x.branch,
    ),
  );
  await release("people", "lee", { name: "Lee" });
  const path = await draft("coordinators", "lee", {
    person: "lee",
    role: "Student coordinator",
    campus: "Bengaluru",
    from: "2023-01-01",
    until: "2098-02-01",
    department: "Chemical Engineering",
    branch: "Information Technology",
  });
  await call(staff, path + "clearance", { version: 1, reference: "reg" });
  await call(staff, path + "submit", { version: 1 }, 422);
});
test("student sees no shared phone in an assigned appointment and an edit requires another clearance", async (t) => {
  const { call, staff, release, draft, student } = await workspace(t);
  await release("people", "sam", { name: "Sam", phone: "+91 9888800000" });
  const assignment = { person: "sam", role: "Coordinator", campus: "Jais" };
  const path = await draft("jais", "a", assignment, student);
  await call(staff, path + "clearance", {
    version: 1,
    reference: "restricted-1",
  });
  await call(student, path + "submit", { version: 1 });
  assert.doesNotMatch(
    JSON.stringify(await call(student, "/work")),
    /restricted-1|9888800000/,
  );
  await call(student, path + "edit", {
    version: 1,
    data: { ...assignment, phoneMode: "show" },
  });
  await call(student, path + "submit", { version: 2 }, 422);
});
