import type { Router } from "express";
import { z } from "zod";
import { join } from "node:path";
import {
  id,
  events,
  atomic,
  withdraw,
  targetInput,
  targetKey,
  readRelease,
} from "@cdc/delivery";
import { audit, transaction, type DB } from "./db.ts";
import { permission } from "./assets.ts";
import { requireRole, Problem, checkSection } from "./policy.ts";
import { roles } from "./directory.ts";
export function directoryRoutes(api: Router, pool: DB, root: string) {
  api.get("/branches", async (_, res) => {
    res.json(
      (await pool.query("select * from branches order by department,branch"))
        .rows,
    );
  });
  api.get("/people", async (_, res) => {
    const a = res.locals.actor;
    if (a.role === "student" && !roles.some((r) => a.sections.includes(r)))
      throw new Problem(403, "No directory assignment.");
    const { rows } = await pool.query(
      `select p.key,r.data from published p join revisions r on p.change_id=r.change_id and p.version=r.version where p.section='people' order by r.data->>'name'`,
    );
    const release = await readRelease(root);
    res.json(
      rows
        .filter(
          (row) =>
            a.role !== "student" ||
            release.contacts.some((c) => c.person === row.key),
        )
        .map((row) => ({
          key: row.key,
          name: row.data.name,
          ...(a.role === "student" ? {} : row.data),
          uses: release.contacts
            .filter((c) => c.person === row.key)
            .map((c) => c.section + " · " + c.role),
        })),
    );
  });
  api.post("/changes/:id/clearance", async (req, res) => {
    const a = res.locals.actor;
    requireRole(a, "admin", "leadership", "staff");
    const change = z.coerce.number().int().positive().parse(req.params.id);
    const input = permission
      .extend({ version: z.int().positive() })
      .parse(req.body);
    await transaction(pool, async (db) => {
      const result = await db.query(
        `insert into clearances(change_id,version,reference,checked_by,valid_until) select id,version,$3,$4,$5 from changes where id=$1 and version=$2 and section=any($6) and state in ('draft','returned','review') on conflict do nothing`,
        [
          change,
          input.version,
          input.reference,
          a.username,
          input.until,
          roles,
        ],
      );
      if (!result.rowCount)
        throw new Problem(409, "Clear only an unchecked current appointment.");
      await audit(db, a.username, "profile clearance", change);
    });
    res.json({ ok: true });
  });
  api.post("/changes/:id/reassign", async (req, res) => {
    const a = res.locals.actor;
    requireRole(a, "staff", "admin", "leadership");
    const change = z.coerce.number().int().positive().parse(req.params.id);
    const input = z
      .strictObject({ version: z.int().positive(), username: id })
      .parse(req.body);
    await transaction(pool, async (db) => {
      const {
        rows: [row],
      } = await db.query(
        "select * from changes where id=$1 and version=$2 and state in ('draft','returned') for update",
        [change, input.version],
      );
      const {
        rows: [to],
      } = await db.query(
        "select username,role,sections from users where username=$1 and active and (expires is null or expires>now())",
        [input.username],
      );
      if (!row || !to)
        throw new Problem(409, "Choose a current draft and active account.");
      checkSection(to, row.section);
      if (to.role === "student")
        throw new Problem(403, "Reassign outgoing work to staff for review.");
      await db.query("update changes set author=$1,updated=now() where id=$2", [
        input.username,
        change,
      ]);
      await audit(db, a.username, "reassign to " + input.username, change);
    });
    res.json({ ok: true });
  });
  api.get("/withdrawals", async (_, res) => {
    requireRole(res.locals.actor, "staff", "admin", "leadership");
    res.json(await events(root));
  });
  api.post("/withdrawals", async (req, res) => {
    const a = res.locals.actor;
    requireRole(a, "admin", "leadership");
    const t = targetInput
      .extend({ reason: z.string().trim().min(1).max(240) })
      .parse(req.body);
    const event = await withdraw(
      root,
      t.group,
      t.key,
      t.field,
      a.username,
      t.reason,
    );
    await mirror(pool, root);
    res.json(event);
  });
  api.post("/restorations", async (req, res) => {
    const a = res.locals.actor;
    requireRole(a, "leadership");
    const input = z
      .strictObject({
        event: z.uuid(),
        reason: z.string().trim().min(1).max(240),
      })
      .parse(req.body);
    const active = (await events(root)).find((e) => e.id === input.event);
    if (!active)
      throw new Problem(409, "No active restriction matches this decision.");
    await audit(pool, a.username, "leadership restoration", input.event);
    await atomic(join(root, "restored", input.event), {
      ...input,
      actor: a.username,
      at: new Date().toISOString(),
    });
    res.json({ ok: true });
  });
}
export async function mirror(pool: DB, root: string) {
  for (const event of await events(root, true)) {
    await transaction(pool, async (db) => {
      const result = await db.query(
        "insert into emergency_history values($1,$2,$3,$4) on conflict do nothing",
        [event.id, targetKey(event), event.actor, event.at],
      );
      if (result.rowCount)
        await audit(db, event.actor, "withdraw " + targetKey(event), event.id);
    });
  }
}
