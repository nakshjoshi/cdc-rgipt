import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { z } from "zod";

export const root = () =>
  process.env.CDC_ROOT || resolve(process.cwd(), "../../.cdc-preview");
export const id = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,79}$/);
export const file = z
  .string()
  .regex(/^[a-z0-9][a-z0-9_-]{0,110}\.(webp|jpg|png|pdf)$/);
export const post = z.object({
  id,
  company: z.string(),
  programme: z.string(),
  alt: z.string(),
  caption: z.string().optional(),
  cohort: z.string().optional(),
  category: z.string().optional(),
  validUntil: z.iso.datetime().optional(),
  original: file,
  thumb: file,
});
export const contact = z.object({
  id,
  name: z.string(),
  email: z.email().optional(),
  phone: z.string().optional(),
  person: id.optional(),
  section: z.enum(["team", "coordinators", "jais"]).optional(),
  role: z.string().optional(),
  campus: z.string().optional(),
  department: z.string().optional(),
  branch: z.string().optional(),
  mailbox: z.email().optional(),
  portrait: file.optional(),
  alt: z.string().optional(),
  from: z.iso.date().optional(),
  until: z.iso.date().optional(),
  validUntil: z.iso.datetime().optional(),
  portraitUntil: z.iso.datetime().optional(),
});
export const notice = z.strictObject({
  id,
  title: z.string().trim().min(1).max(180),
  body: z.string().trim().max(1500).optional(),
  href: z
    .url({ protocol: /^https$/ })
    .refine(
      (v) => !new URL(v).username && !new URL(v).password,
      "Use a public link",
    ),
  deadline: z.iso.datetime().optional(),
  expires: z.iso.datetime(),
});
export const inbox = z.strictObject({
  id,
  title: z.string().trim().min(1).max(100),
  email: z.email(),
});
export const document = z.strictObject({
  id,
  title: z.string().trim().min(1).max(180),
  source: z
    .url({ protocol: /^https$/, hostname: /^(?:[a-z0-9-]+\.)*rgipt\.ac\.in$/i })
    .refine(
      (v) =>
        !new URL(v).username &&
        !new URL(v).password &&
        !new URL(v).searchParams.has("X-Amz-Signature"),
    ),
  year: z.string().min(4).max(20),
  campus: z.string().min(2).max(100),
  uses: z
    .array(z.enum(["quick-links", "students"]))
    .min(1)
    .max(2),
  file,
  validUntil: z.iso.datetime().optional(),
});
export const schema = z.object({
  schema: z.literal(1),
  id,
  posts: z.array(post),
  documents: z.array(document).default([]),
  contacts: z.array(contact),
  notices: z.array(notice).default([]),
  inboxes: z.array(inbox).default([]),
});
export type Release = z.infer<typeof schema>;
export const headers = {
  "Cache-Control": "private, no-store, max-age=0, must-revalidate",
  "X-Content-Type-Options": "nosniff",
} as const;

export async function atomic(path: string, data: unknown) {
  const temp = path + "." + randomUUID();
  await writeFile(temp, JSON.stringify(data), {
    mode: 0o600,
    flag: "wx",
    flush: true,
  });
  await rename(temp, path);
}

export async function storeRelease(dir: string, input: z.input<typeof schema>) {
  const release = schema.parse(input);
  await mkdir(join(dir, "releases"), { recursive: true });
  await mkdir(join(dir, "withdrawn"), { recursive: true });
  await mkdir(join(dir, "restored"), { recursive: true });
  await atomic(join(dir, "releases", release.id + ".json"), release);
  await atomic(join(dir, "active.json"), { id: release.id });
}

export async function readSnapshot(dir: string): Promise<Release> {
  const pointer = JSON.parse(await readFile(join(dir, "active.json"), "utf8"));
  const current = id.parse(pointer.id);
  const release = schema.parse(
    JSON.parse(
      await readFile(join(dir, "releases", current + ".json"), "utf8"),
    ),
  );
  if (release.id !== current) throw Error("Release mismatch");
  return release;
}
export async function readRelease(dir: string): Promise<Release> {
  const release = await readSnapshot(dir);
  const denied = await restrictions(dir);
  const day = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const valid = (until?: string) => !until || Date.parse(until) > Date.now();
  release.documents = release.documents.filter(
    (d) => !denied.has("documents." + d.id) && valid(d.validUntil),
  );
  release.notices = release.notices.filter(
    (n) =>
      !denied.has("notices." + n.id) &&
      Date.parse(n.expires) > Date.now() &&
      (!n.deadline || Date.parse(n.deadline) > Date.now()),
  );
  release.inboxes = release.inboxes.filter(
    (n) => !denied.has("inboxes." + n.id),
  );
  release.posts = release.posts.filter(
    (p) => !denied.has("posts." + p.id) && valid(p.validUntil),
  );
  release.contacts = release.contacts
    .filter(
      (c) =>
        !denied.has("contacts." + c.id) &&
        !denied.has("people." + c.person) &&
        (!c.from || c.from <= day) &&
        (!c.until || c.until >= day) &&
        valid(c.validUntil),
    )
    .map((c) => {
      const hidden = (field: string) =>
        denied.has("contacts." + c.id + "." + field) ||
        denied.has("people." + c.person + "." + field);
      if (hidden("phone")) delete c.phone;
      if (hidden("email")) delete c.email;
      if (hidden("mailbox")) delete c.mailbox;
      if (hidden("portrait") || !valid(c.portraitUntil)) {
        delete c.portrait;
        delete c.alt;
      }
      delete c.portraitUntil;
      delete c.validUntil;
      return c;
    });
  for (const material of [...release.posts, ...release.documents])
    delete material.validUntil;
  return release;
}
export const targetInput = z.strictObject({
  group: z.enum([
    "posts",
    "contacts",
    "people",
    "documents",
    "notices",
    "inboxes",
  ]),
  key: id,
  field: z.enum(["phone", "email", "portrait", "mailbox"]).optional(),
});
export type Target = z.infer<typeof targetInput>;
export const targetKey = (t: Target) =>
  [t.group, t.key, t.field].filter(Boolean).join(".");
export const eventSchema = targetInput.extend({
  id: z.uuid(),
  at: z.iso.datetime(),
  actor: id,
  reason: z.string().min(1).max(240),
});
export type Event = z.infer<typeof eventSchema>;
export async function events(dir: string, all = false): Promise<Event[]> {
  const list = await readdir(join(dir, "withdrawn"));
  const restored: string[] = await readdir(join(dir, "restored")).catch((e) => {
    if (e.code === "ENOENT") return [];
    throw e;
  });
  const allEvents = await Promise.all(
    list.map(async (name) => {
      const value = JSON.parse(
        await readFile(join(dir, "withdrawn", name), "utf8"),
      );
      if (!value.id) {
        const [group, key, field] = name.split(".");
        const hex = createHash("sha256")
          .update(name + value.at)
          .digest("hex");
        const legacyId = [
          hex.slice(0, 8),
          hex.slice(8, 12),
          "4" + hex.slice(13, 16),
          "a" + hex.slice(17, 20),
          hex.slice(20, 32),
        ].join("-");
        return eventSchema.parse({
          group,
          key,
          field,
          id: legacyId,
          at: value.at,
          actor: "cli",
          reason: "Legacy withdrawal",
        });
      }
      return eventSchema.parse(value);
    }),
  );
  return all ? allEvents : allEvents.filter((e) => !restored.includes(e.id));
}
export async function restrictions(dir: string) {
  return new Set((await events(dir)).map(targetKey));
}
export async function withdraw(
  dir: string,
  group: string,
  key: string,
  field?: string,
  actor = "cli",
  reason = "Manual withdrawal",
) {
  const t = targetInput.parse({ group, key, field });
  if (field && !["contacts", "people"].includes(group))
    throw Error("Invalid target");
  const existing = (await events(dir)).find(
    (event) => targetKey(event) === targetKey(t),
  );
  if (existing) return existing;
  const current = await readSnapshot(dir);
  const found =
    t.group === "people"
      ? current.contacts.some((c) => c.person === key)
      : current[t.group].some((row) => row.id === key);
  if (!found) throw Error("Unknown target");
  const event = eventSchema.parse({
    ...t,
    id: randomUUID(),
    at: new Date().toISOString(),
    actor,
    reason,
  });
  // Stage outside the reader's directory so it never encounters a half-written event.
  const staging = join(dir, event.id + ".pending");
  await atomic(staging, event);
  await rename(staging, join(dir, "withdrawn", event.id));
  return event;
}
export function mediaKeys(release: Release) {
  return [
    ...release.posts.flatMap((p) => [p.original, p.thumb]),
    ...release.documents.map((d) => d.file),
    ...release.contacts.flatMap((c) => (c.portrait ? [c.portrait] : [])),
  ];
}
export async function mediaFile(dir: string, key: string) {
  if (!file.safeParse(key).success) return null;
  if (!mediaKeys(await readRelease(dir)).includes(key)) return null;
  return join(dir, "objects", key);
}
