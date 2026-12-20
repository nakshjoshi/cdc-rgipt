import { z } from "zod";
import { isDeepStrictEqual } from "node:util";
import {
  id,
  contact,
  document,
  post,
  restrictions,
  type Release,
} from "@cdc/delivery";
import { assetFor, stage } from "./assets.ts";
import { Problem } from "./policy.ts";
import type { Client } from "./db.ts";
import type { Item } from "./content.ts";

const label = z.string().trim().min(1).max(160);
const profile = z.strictObject({
  name: label,
  email: z.email().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d ()-]{7,24}$/)
    .optional(),
});
const choice = z.enum(["inherit", "hide", "show"]).default("inherit");
const photo = { asset: z.uuid(), alt: z.string().trim().min(1).max(500) };
const appointment = z.strictObject({
  person: id,
  role: label,
  campus: label,
  department: label.optional(),
  branch: label.optional(),
  from: z.iso.date().optional(),
  until: z.iso.date().optional(),
  mailbox: z.email().optional(),
  emailMode: choice,
  phoneMode: choice,
  portraitMode: choice,
  asset: photo.asset.optional(),
  alt: photo.alt.optional(),
});
const poster = z.strictObject({
  ...photo,
  company: label,
  programme: label,
  category: label.optional(),
  cohort: label.optional(),
  caption: z.string().max(600).optional(),
});
const policy = document
  .omit({ id: true, file: true, validUntil: true })
  .extend({ asset: z.uuid() });
export const roles = ["team", "jais", "coordinators"];
export const personKey = (section: string, key: string) =>
  id.parse(section + "-" + key);
type Revision = Item & { id: number; version: number; dependencies?: unknown };
function fail(message: string): never {
  throw new Problem(422, message);
}
export function validateDirectory({ section, key, data }: Item, at: Date) {
  if (section === "people") {
    profile.parse(data);
    return;
  }
  if (section === "posts") {
    poster.parse(data);
    return;
  }
  if (section === "documents") {
    policy.parse(data);
    return;
  }
  if (!roles.includes(section)) fail("Unsupported section.");
  personKey(section, key);
  if (data.retire) {
    z.strictObject({ retire: z.literal(true) }).parse(data);
    return;
  }
  const a = appointment.parse(data);
  if (a.asset && !a.alt) fail("Describe the portrait.");
  if (a.branch && !a.department) fail("Select the department for this branch.");
  if (
    section === "coordinators" &&
    (!a.branch || !a.department || !a.from || !a.until)
  )
    fail("Student appointments require a branch, department and term dates.");
  if (
    (a.until && Date.parse(a.until + "T18:30:00Z") <= at.getTime()) ||
    (a.from && a.until && a.from > a.until)
  )
    fail("Check the appointment dates.");
}
export async function currentRecords(db: Client) {
  return (
    await db.query<Revision>(
      `select p.change_id as id,p.section,p.key,p.version,r.data from published p join revisions r on p.change_id=r.change_id and p.version=r.version where p.section in ('people','team','jais','coordinators') order by p.section,p.key`,
    )
  ).rows;
}
function dependencies(records: Revision[], c: Revision) {
  if (c.section === "people")
    return records.filter((r) => r.data.person === c.key);
  if (!roles.includes(c.section)) return [];
  if (c.data.retire)
    return records.filter(
      (r) => r.section === c.section && r.key === c.key && !r.data.retire,
    );
  return records.filter(
    (r) => r.section === "people" && r.key === c.data.person,
  );
}
async function clearance(db: Client, c: Revision, at: Date) {
  const {
    rows: [row],
  } = await db.query(
    "select * from clearances where change_id=$1 and version=$2 and (valid_until is null or valid_until>$3)",
    [c.id, c.version, at],
  );
  if (!row)
    fail(
      "Staff must verify permission for this appointment and its visible fields.",
    );
  return row;
}
export async function checkDependencies(
  db: Client,
  c: Revision,
  at: Date,
  submit = false,
) {
  if (c.data.branch && roles.includes(c.section)) {
    const {
      rows: [record],
    } = await db.query("select * from branches where lower(branch)=lower($1)", [
      String(c.data.branch).trim(),
    ]);
    if (record && record.department !== String(c.data.department).trim())
      fail("This branch belongs to " + record.department + ".");
  }
  if (c.data.asset)
    await assetFor(db, c.section, c.key, String(c.data.asset), at);
  if (c.section !== "people" && !roles.includes(c.section)) return;
  if (roles.includes(c.section) && !c.data.retire) await clearance(db, c, at);
  const pinned = dependencies(await currentRecords(db), c).map((r) => ({
    section: r.section,
    key: r.key,
    id: r.id,
    version: r.version,
  }));
  if (roles.includes(c.section) && !pinned.length)
    fail("Choose a published profile or an active appointment to retire.");
  if (submit)
    await db.query("update changes set dependencies=$2 where id=$1", [
      c.id,
      JSON.stringify(pinned),
    ]);
  else if (!isDeepStrictEqual(c.dependencies, pinned))
    throw new Problem(
      409,
      "A linked profile or appointment changed. Submit a new revision for review.",
    );
}
export async function blocked(root: string, c: Item) {
  const denied = await restrictions(root);
  if (c.data.retire) return false;
  if (roles.includes(c.section))
    return (
      denied.has("contacts." + personKey(c.section, c.key)) ||
      denied.has("people." + c.data.person)
    );
  return denied.has(
    (c.section === "contact" ? "inboxes" : c.section) + "." + c.key,
  );
}
async function card(
  db: Client,
  root: string,
  c: Revision,
  person: Record<string, unknown>,
  at: Date,
) {
  const p = profile.parse(person),
    a = appointment.parse(c.data),
    permit = await clearance(db, c, at);
  const { role, campus, from, until, department, branch, mailbox } = a;
  const portrait =
    a.asset &&
    (a.portraitMode === "show" ||
      (a.portraitMode === "inherit" && c.section !== "jais"))
      ? await assetFor(db, c.section, c.key, a.asset, at)
      : null;
  return contact.parse({
    id: personKey(c.section, c.key),
    person: a.person,
    section: c.section,
    name: p.name,
    role,
    campus,
    from,
    until,
    department,
    branch,
    mailbox,
    validUntil: permit.valid_until?.toISOString(),
    portraitUntil: portrait?.valid_until?.toISOString(),
    ...(a.phoneMode === "show" && p.phone ? { phone: p.phone } : {}),
    ...(a.emailMode !== "hide" && p.email ? { email: p.email } : {}),
    ...(portrait ? { portrait: await stage(root, portrait), alt: a.alt } : {}),
  });
}
async function retire(
  db: Client,
  release: Release,
  c: Revision,
  records: Revision[],
) {
  const old = records.find((r) => r.section === c.section && r.key === c.key);
  if (!old) fail("This appointment has ended.");
  const a = appointment.parse(old.data);
  const profileRecord = records.find(
    (r) => r.section === "people" && r.key === a.person,
  )!;
  const p = profile.parse(profileRecord.data);
  await db.query(
    "insert into service_history(change_id,name,role,department,branch,campus,starts,ends) values($1,$2,$3,$4,$5,$6,$7,least(coalesce($8::date,current_date),current_date)) on conflict do nothing",
    [c.id, p.name, a.role, a.department, a.branch, a.campus, a.from, a.until],
  );
  release.contacts = release.contacts.filter(
    (row) => row.id !== personKey(c.section, c.key),
  );
  const portraitIds = (
    await db.query(
      `select distinct f.id as asset from revisions r
 join changes ch on ch.id=r.change_id
 join assets f on f.section=ch.section and f.key=ch.key and f.id::text=r.data->>'asset'
 where ch.section=$1 and ch.key=$2 and r.data->>'person'=$3
 and not exists (
  select 1 from revisions other join changes oc on oc.id=other.change_id
  where oc.section=ch.section and oc.key=ch.key and oc.state='published'
  and other.version=oc.version and other.data->>'person'<>$3 and other.data->>'asset'=f.id::text
 )`,
      [c.section, c.key, a.person],
    )
  ).rows.map((row) => row.asset);
  const shared = records.some(
    (r) => r.id !== old.id && r.data.person === a.person,
  );
  const files = portraitIds.flatMap((k) => [k + ".webp", k + "-thumb.webp"]);
  await db.query(
    "update assets set reference=null,retired=true where id=any($1::uuid[])",
    [portraitIds],
  );
  await db.query(
    `delete from clearances where (change_id,version) in (select r.change_id,r.version from revisions r join changes ch on ch.id=r.change_id where ch.section=$1 and ch.key=$2 and r.data->>'person'=$3)`,
    [c.section, c.key, a.person],
  );
  await db.query(
    `update revisions r set data=data-'asset'-'alt'-'mailbox' from changes ch where ch.id=r.change_id and ch.section=$1 and ch.key=$2 and r.data->>'person'=$3`,
    [c.section, c.key, a.person],
  );
  if (!shared)
    await db.query(
      `update revisions r set data=data-'email'-'phone' from changes ch where ch.id=r.change_id and ch.section='people' and ch.key=$1`,
      [a.person],
    );
  await db.query(
    "insert into purge_queue(person,appointment,files) values($1,$2,$3) on conflict(person,appointment) do update set files=purge_queue.files||excluded.files",
    [a.person, personKey(c.section, c.key), files],
  );
}
export async function projectDirectory(
  db: Client,
  root: string,
  release: Release,
  c: Revision,
  at: Date,
) {
  const { section, key, data } = c;
  if (section === "posts" || section === "documents") {
    const file = await assetFor(db, section, key, String(data.asset), at);
    const original = await stage(root, file),
      validUntil = file.valid_until?.toISOString();
    const { asset, ...values } = data;
    if (section === "posts")
      release.posts = [
        post.parse({
          ...values,
          id: key,
          original,
          thumb: await stage(root, file, true),
          validUntil,
        }),
        ...release.posts.filter((p) => p.id !== key),
      ];
    else
      release.documents = [
        document.parse({ ...values, id: key, file: original, validUntil }),
        ...release.documents.filter((d) => d.id !== key),
      ];
    return;
  }
  const records = await currentRecords(db);
  if (data.retire) return retire(db, release, c, records);
  const previous = records.find((r) => r.section === section && r.key === key);
  if (
    section === "coordinators" &&
    previous?.data.person &&
    previous.data.person !== data.person
  )
    await retire(db, release, c, records);
  if (data.branch) {
    const a = appointment.parse(data);
    await db.query(
      "insert into branches values($1,$2) on conflict do nothing",
      [a.branch, a.department],
    );
  }
  const updates = section === "people" ? dependencies(records, c) : [c];
  for (const row of updates) {
    const person = section === "people" ? c : dependencies(records, c)[0];
    const result = await card(db, root, row, person.data, at);
    release.contacts = [
      ...release.contacts.filter((p) => p.id !== result.id),
      result,
    ];
  }
}
