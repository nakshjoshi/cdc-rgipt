import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  readRelease,
  withdraw,
  storeRelease,
  mediaFile,
} from "../packages/delivery/index.ts";
import { fixture } from "../scripts/fixture.mjs";

test("read-only release filters by ID and field, preserves restrictions on rollback", async () => {
  const root = await mkdtemp(join(tmpdir(), "cdc-"));
  await fixture(root);
  const before = await readRelease(root);
  assert.equal(before.posts.length, 2);
  assert.ok(!JSON.stringify(before).includes("PRIVATE"));
  const [a, b] = before.posts;
  assert.equal(a.company, b.company);
  assert.ok(await mediaFile(root, a.original));
  await Promise.all([
    withdraw(root, "posts", a.id),
    withdraw(root, "contacts", "demo", "phone"),
  ]);
  await withdraw(root, "posts", a.id);
  const after = await readRelease(root);
  assert.deepEqual(after.posts, [b]);
  assert.ok(after.contacts[0].email && !("phone" in after.contacts[0]));
  assert.ok(!JSON.stringify(after).includes(a.programme));
  assert.equal(await mediaFile(root, a.original), null);
  assert.equal(await mediaFile(root, a.thumb), null);
  assert.equal(await mediaFile(root, "../active.json"), null);
  assert.ok(await mediaFile(root, b.original));
  await storeRelease(root, { ...before, id: "rollback" });
  assert.equal((await readRelease(root)).posts.length, 1);
  await withdraw(root, "posts", b.id);
  assert.deepEqual((await readRelease(root)).posts, []);
  await writeFile(join(root, "active.json"), "invalid");
  await assert.rejects(readRelease(root));
});
