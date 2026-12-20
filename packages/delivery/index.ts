import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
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
  original: file,
  thumb: file,
});
export const contact = z.object({
  id,
  name: z.string(),
  email: z.email().optional(),
  phone: z.string().optional(),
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
export const schema = z.object({
  schema: z.literal(1),
  id,
  posts: z.array(post),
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
  const denied = new Set(await readdir(join(dir, "withdrawn")));
  release.notices = release.notices.filter(
    (n) =>
      !denied.has("notices." + n.id) &&
      Date.parse(n.expires) > Date.now() &&
      (!n.deadline || Date.parse(n.deadline) > Date.now()),
  );
  release.inboxes = release.inboxes.filter(
    (n) => !denied.has("inboxes." + n.id),
  );
  release.posts = release.posts.filter((p) => !denied.has("posts." + p.id));
  release.contacts = release.contacts
    .filter((c) => !denied.has("contacts." + c.id))
    .map((c) => {
      if (denied.has("contacts." + c.id + ".phone")) delete c.phone;
      if (denied.has("contacts." + c.id + ".email")) delete c.email;
      return c;
    });
  return release;
}

export async function withdraw(
  dir: string,
  group: string,
  key: string,
  field?: string,
) {
  const name = z.enum(["posts", "contacts", "notices", "inboxes"]).parse(group);
  const target =
    name +
    "." +
    id.parse(key) +
    (field ? "." + z.enum(["phone", "email"]).parse(field) : "");
  if (field && name !== "contacts") throw Error("Invalid target");
  const path = join(dir, "withdrawn", target);
  if ((await readdir(join(dir, "withdrawn"))).includes(target)) return;
  if (!(await readRelease(dir))[name].some((row) => row.id === key))
    throw Error("Unknown target");
  await writeFile(path, JSON.stringify({ at: new Date().toISOString() }), {
    flag: "wx",
    flush: true,
    mode: 0o600,
  }).catch((err) => {
    if (err.code !== "EEXIST") throw err;
  });
}

export async function mediaFile(dir: string, key: string) {
  if (!file.safeParse(key).success) return null;
  const release = await readRelease(dir);
  if (!release.posts.some((p) => p.original === key || p.thumb === key))
    return null;
  return join(dir, "objects", key);
}
