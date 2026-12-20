import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { compare } from "bcryptjs";
import { readFile } from "node:fs/promises";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import {
  id,
  events,
  readSnapshot,
  readRelease,
  withdraw,
  targetInput,
  type Target,
  type Release,
  mediaKeys,
} from "@cdc/delivery";

function choices(data: Release) {
  const options: (Target & { label: string; links: string[] })[] = [];
  for (const p of data.posts)
    options.push({
      group: "posts",
      key: p.id,
      label: p.company + " · " + p.programme + " · " + p.id,
      links: [p.original, p.thumb],
    });
  for (const p of data.documents)
    options.push({
      group: "documents",
      key: p.id,
      label: p.title + " · " + p.year + " · " + p.uses.join(", "),
      links: [p.file],
    });
  for (const p of data.notices)
    options.push({ group: "notices", key: p.id, label: p.title, links: [] });
  for (const p of data.inboxes)
    options.push({ group: "inboxes", key: p.id, label: p.title, links: [] });
  for (const p of data.contacts) {
    const label = p.name + " · " + (p.section || "Contact");
    options.push({
      group: "contacts",
      key: p.id,
      label: label + " · Entire appointment",
      links: p.portrait ? [p.portrait] : [],
    });
    if (
      p.person &&
      !options.some(
        (t) => t.group === "people" && t.key === p.person && !t.field,
      )
    ) {
      options.push({
        group: "people",
        key: p.person,
        label: p.name + " · All appointments",
        links: data.contacts
          .filter((c) => c.person === p.person)
          .flatMap((c) => (c.portrait ? [c.portrait] : [])),
      });
    }
    for (const field of ["phone", "email", "portrait", "mailbox"] as const) {
      if (!p[field]) continue;
      const global = p.person && field !== "mailbox";
      const group = global ? "people" : "contacts",
        key = global ? p.person! : p.id;
      if (
        options.some(
          (t) => t.group === group && t.key === key && t.field === field,
        )
      )
        continue;
      options.push({
        group,
        key,
        field,
        label: (global ? p.name + " · All uses" : label) + " · " + field,
        links:
          field === "portrait"
            ? data.contacts
                .filter((c) => (global ? c.person === p.person : c.id === p.id))
                .flatMap((c) => (c.portrait ? [c.portrait] : []))
            : [],
      });
    }
  }
  return options;
}
export async function verify(root: string, origin: string, links: string[]) {
  try {
    const expected = await readRelease(root);
    const probe = (path: string) =>
      fetch(origin + path, {
        cache: "no-store",
        signal: AbortSignal.timeout(4000),
        redirect: "error",
      });
    const [page, json, ...media] = await Promise.all([
      probe("/"),
      probe("/release"),
      ...links
        .filter((f) => !mediaKeys(expected).includes(f))
        .map((key) => probe("/media/" + key)),
    ]);
    return (
      page.ok &&
      json.ok &&
      (await page.text()).includes('data-release="' + expected.id + '"') &&
      isDeepStrictEqual(await json.json(), expected) &&
      media.every((r) => r.status === 404)
    );
  } catch {
    return false;
  }
}
export function createControl({
  root,
  config,
  origin,
  publicOrigin,
}: {
  root: string;
  config: string;
  origin: string;
  publicOrigin: string;
}) {
  const app = express();
  app.use(
    helmet({
      strictTransportSecurity: origin.startsWith("https:") ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          "upgrade-insecure-requests": origin.startsWith("https:") ? [] : null,
        },
      },
    }),
  );
  app.use((_, res, next) => {
    res.set("Cache-Control", "private, no-store");
    next();
  });
  app.use(express.static(fileURLToPath(new URL("./public", import.meta.url))));
  app.use(
    rateLimit({ limit: 12, windowMs: 60000, skipSuccessfulRequests: true }),
  );
  app.use(express.json({ limit: "4kb" }));
  app.use(async (req, res, next) => {
    if (req.method !== "POST" || req.get("origin") !== origin) {
      res.sendStatus(403);
      return;
    }
    const credentials = req.get("authorization") || "";
    const [user, password] = Buffer.from(
      credentials.startsWith("Basic ") ? credentials.slice(6) : "",
      "base64",
    )
      .toString()
      .split(":");
    const operators = JSON.parse(await readFile(config, "utf8"));
    const entry = operators[user];
    if (
      !id.safeParse(user).success ||
      !password ||
      !entry ||
      !["admin", "leadership"].includes(entry.role) ||
      entry.revoked ||
      !(await compare(password, entry.hash))
    ) {
      res.sendStatus(401);
      return;
    }
    res.locals.user = user;
    next();
  });
  app.post("/status", async (_, res) => {
    const data = await readRelease(root);
    res.json({ items: choices(data), active: await events(root) });
  });
  app.post("/withdrawals", async (req, res) => {
    const { group, key, field, reason } = targetInput
      .extend({ reason: z.string().trim().min(1).max(240) })
      .parse(req.body);
    const selection = choices(await readSnapshot(root)).find(
      (t) => t.group === group && t.key === key && t.field === field,
    );
    if (!selection) {
      res.sendStatus(404);
      return;
    }
    const event = await withdraw(
      root,
      group,
      key,
      field,
      res.locals.user,
      reason,
    );
    const verified = await verify(root, publicOrigin, selection.links);
    res.json({ ...event, verified });
  });
  app.use((_req, res) => {
    res.sendStatus(404);
  });
  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      res.sendStatus(err instanceof z.ZodError ? 422 : 503);
    },
  );
  return app;
}
