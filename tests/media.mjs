import { test } from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { workspace, preview } from "./helpers.mjs";
import { readRelease, mediaFile, withdraw, storeRelease } from "@cdc/delivery";
import { publishDue } from "../apps/api/worker.ts";
async function upload(ctx, section, key, bytes, status = 201) {
  const response = await ctx.request("/assets/" + section + "/" + key, {
    method: "POST",
    headers: {
      cookie: ctx.staff,
      origin: "http://localhost:3200",
      "content-type": "application/octet-stream",
    },
    body: bytes,
  });
  assert.equal(response.status, status, await response.clone().text());
  return (await response.json()).id;
}
async function clear(ctx, id) {
  await ctx.call(
    ctx.student,
    "/assets/" + id + "/clear",
    { reference: "no" },
    403,
  );
  await ctx.call(ctx.staff, "/assets/" + id + "/clear", {
    reference: "PRIVATE-PERMISSION",
  });
}
const image = (color) =>
  sharp({ create: { width: 360, height: 360, channels: 3, background: color } })
    .jpeg()
    .toBuffer();
test("poster versions use private S3 storage, pinned approvals, and guarded URLs", async (t) => {
  const ctx = await workspace(t);
  const { call, release, root, pool, draft, staff, student } = ctx;
  await upload(ctx, "posts", "opening", Buffer.from("not an image"), 422);
  const asset = await upload(ctx, "posts", "opening", await image("red"));
  assert.equal(
    (
      await ctx.request("/assets/" + asset + "/preview", {
        headers: { cookie: student },
      })
    ).status,
    403,
  );
  const post = {
    asset,
    company: "Orbit",
    programme: "Engineering",
    alt: "Graduate class",
  };
  const path = await draft("posts", "opening", post);
  await call(staff, path + "submit", { version: 1 }, 422);
  await clear(ctx, asset);
  assert.doesNotMatch(
    JSON.stringify(await call(student, "/assets")),
    /PRIVATE/,
  );
  const wrong = await draft("posts", "another", post);
  await call(staff, wrong + "submit", { version: 1 }, 422);
  await release("posts", "opening", post);
  const first = (await readRelease(root)).posts[0];
  assert.ok(await mediaFile(root, first.thumb));
  const second = await upload(ctx, "posts", "opening", await image("blue"));
  await clear(ctx, second);
  await release("posts", "opening", { ...post, asset: second });
  const snapshot = await readRelease(root),
    current = snapshot.posts[0];
  assert.notEqual(first.original, current.original);
  assert.equal(await mediaFile(root, first.thumb), null);
  assert.doesNotMatch(JSON.stringify(snapshot), /PRIVATE/);
  await release("posts", "opening", post, false);
  await withdraw(root, "posts", "opening");
  await publishDue(pool, root);
  assert.equal(
    (await pool.query("select state from changes order by id desc limit 1"))
      .rows[0].state,
    "withdrawn",
  );
  await storeRelease(root, { ...snapshot, id: "rollback" });
  assert.equal(await mediaFile(root, current.original), null);
  assert.equal(await mediaFile(root, current.thumb), null);
});
test("approved policy copy updates both placements, supports ranges and revokes old links", async (t) => {
  const ctx = await workspace(t);
  const { root, release } = ctx;
  const host = await preview(t, root);
  const document = await PDFDocument.create();
  document.addPage();
  const item = {
    title: "Placement policy",
    campus: "Bengaluru",
    year: "2026",
    source: "https://www.rgipt.ac.in/old.pdf",
    uses: ["students", "quick-links"],
  };
  let prior;
  for (const year of ["2026", "2027"]) {
    const asset = await upload(
      ctx,
      "documents",
      "policy",
      await document.save(),
    );
    await clear(ctx, asset);
    await release("documents", "policy", { ...item, asset, year });
    const {
      documents: [doc],
    } = await readRelease(root);
    const url = host + "/media/" + doc.file;
    const page = await (await fetch(host)).text();
    assert.equal(page.split('href="/media/' + doc.file + '"').length - 1, 2);
    const file = await fetch(url, { headers: { range: "bytes=0-4" } });
    assert.equal(file.status, 206);
    assert.equal(await file.text(), "%PDF-");
    assert.equal(
      (await fetch(url, { headers: { range: "bytes=9000000-" } })).status,
      416,
    );
    if (prior) assert.equal((await fetch(prior)).status, 404);
    prior = url;
  }
  await withdraw(root, "documents", "policy");
  assert.equal(
    (await fetch(prior, { headers: { range: "bytes=0-4" } })).status,
    404,
  );
});

test("retiring a student removes the private portrait, public cache and historical contact fields", async (t) => {
  const ctx = await workspace(t);
  const { root, release, call, staff, pool } = ctx;
  const asset = await upload(
    ctx,
    "coordinators",
    "term",
    await image("orange"),
  );
  await clear(ctx, asset);
  await release("people", "alex", {
    name: "Alex",
    phone: "+91 9333322211",
    email: "term@example.org",
  });
  await release("coordinators", "term", {
    person: "alex",
    role: "Student coordinator",
    campus: "Bengaluru",
    from: "2024-06-01",
    until: "2099-06-01",
    department: "Sciences",
    branch: "Mathematics",
    asset,
    alt: "Alex",
    phoneMode: "show",
  });
  const snapshot = await readRelease(root),
    p = snapshot.contacts.find((c) => c.person === "alex");
  const { access, readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const path = await mediaFile(root, p.portrait);
  await access(path);
  assert.equal(p.phone, "+91 9333322211");
  await release("coordinators", "term", { retire: true });
  const { purgeRetired } = await import("../apps/api/retention.ts");
  await purgeRetired(pool, root);
  assert.equal((await call(staff, "/assets")).length, 0);
  assert.equal((await pool.query("select * from purge_queue")).rowCount, 0);
  await assert.rejects(access(path), { code: "ENOENT" });
  const past = await readFile(
    join(root, "releases", snapshot.id + ".json"),
    "utf8",
  );
  assert.doesNotMatch(past, /term@example|9333322211|Alex/);
});
test("private objects reject anonymous reads, and a deleted S3 copy cannot block the next job", async (t) => {
  const { S3Client, DeleteObjectCommand } = await import("@aws-sdk/client-s3");
  const ctx = await workspace(t);
  const { root, release, pool } = ctx;
  const asset = await upload(ctx, "posts", "lost", await image("blue"));
  await clear(ctx, asset);
  const endpoint = process.env.CDC_S3_ENDPOINT,
    Bucket = process.env.CDC_S3_BUCKET,
    Key = "private/versions/" + asset + ".webp";
  assert.match(endpoint, /^http:\/\/127\.0\.0\.1:/);
  assert.ok(
    [401, 403].includes(
      (await fetch(endpoint + "/" + Bucket + "/" + Key)).status,
    ),
  );
  const client = new S3Client({
    region: process.env.CDC_S3_REGION,
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.CDC_S3_ACCESS,
      secretAccessKey: process.env.CDC_S3_SECRET,
    },
  });
  await release(
    "posts",
    "lost",
    { company: "Unavailable file", programme: "Course", alt: "Student", asset },
    false,
  );
  await client.send(new DeleteObjectCommand({ Bucket, Key }));
  await release(
    "contact",
    "primary",
    { title: "CDC office", email: "office@example.org" },
    false,
  );
  await publishDue(pool, root);
  await publishDue(pool, root);
  assert.equal((await readRelease(root)).inboxes.length, 1);
  assert.equal(
    (await pool.query("select state from changes where key='lost'")).rows[0]
      .state,
    "returned",
  );
});

test("an unreviewed portrait selection cannot retire an independent poster", async (t) => {
  const ctx = await workspace(t);
  const { root, release, draft, pool } = ctx;
  const asset = await upload(ctx, "posts", "graduate", await image("green"));
  await clear(ctx, asset);
  await release("posts", "graduate", {
    company: "Orbit",
    programme: "Engineering",
    alt: "Graduate",
    asset,
  });
  await release("people", "graduate", { name: "Graduate" });
  await release("coordinators", "rep", {
    person: "graduate",
    role: "Student coordinator",
    campus: "Bengaluru",
    from: "2024-06-01",
    until: "2099-06-01",
    department: "Sciences",
    branch: "Mathematics",
  });
  await draft("coordinators", "rep", { person: "graduate", asset });
  await release("coordinators", "rep", { retire: true });
  assert.equal(
    (await pool.query("select retired from assets where id=$1", [asset]))
      .rows[0].retired,
    false,
  );
  assert.ok(await mediaFile(root, (await readRelease(root)).posts[0].original));
});
