import { checkDependencies } from "./directory.ts";
import { createHash, randomUUID } from "node:crypto";
import { z } from "zod";
import type { Router } from "express";
import { audit, transaction, type DB, type Client } from "./db.ts";
import { checkSection, requireRole, Problem, type Actor } from "./policy.ts";
import { draftInput, routine, validate, type Item } from "./content.ts";
import { readSnapshot } from "@cdc/delivery";
type Change = Item & {
  id: number;
  version: number;
  base_id: number | null;
  author: string;
  state: string;
  earliest: Date | null;
  schedule: number;
};
const conflict = (
  message = "This draft changed. Refresh before continuing.",
): never => {
  throw new Problem(409, message);
};
const input = z.strictObject({
  version: z.int().positive(),
  schedule: z.int().nonnegative().optional(),
  data: draftInput.optional(),
  decision: z.enum(["approve", "reject", "return"]).optional(),
  comment: z.string().trim().max(1000).optional(),
  earliest: z.iso.datetime().optional(),
  at: z.iso.datetime().optional(),
  immediate: z.boolean().optional(),
  hold: z.boolean().optional(),
  operation: z.uuid().optional(),
});
export async function stale(db: Client, item: Change) {
  const {
    rows: [row],
  } = await db.query(
    "select change_id from published where section=$1 and key=$2",
    [item.section, item.key],
  );
  return (row?.change_id ?? null) !== item.base_id;
}
export function workflow(api: Router, pool: DB, root: string) {
  api.post("/changes/:id/:action", async (req, res) => {
    const actor: Actor = res.locals.actor;
    const action = z
      .enum(["edit", "submit", "review", "release"])
      .parse(req.params.action);
    if (action === "review") requireRole(actor, "staff", "admin", "leadership");
    if (action === "release") requireRole(actor, "admin", "leadership");
    const args = input.parse(req.body),
      id = z.coerce.number().int().positive().parse(req.params.id);
    const result = await transaction(pool, async (db) => {
      const {
        rows: [c],
      } = await db.query<Change>(
        "select c.*,r.data from changes c join revisions r on r.change_id=c.id and c.version=r.version where c.id=$1 for update of c",
        [id],
      );
      if (!c) throw new Problem(404, "Draft not found");
      checkSection(actor, c.section);
      if (actor.role === "student" && c.author !== actor.username)
        throw new Problem(403, "You can only edit your own drafts.");
      const fingerprint = createHash("sha256")
        .update(JSON.stringify([id, action, args]))
        .digest("hex");
      if (args.operation) {
        const {
          rows: [prior],
        } = await db.query(
          "select * from receipts where actor=$1 and operation=$2",
          [actor.username, args.operation],
        );
        if (prior) {
          if (prior.fingerprint !== fingerprint) conflict();
          return prior.response;
        }
      }
      if (
        c.version !== args.version ||
        (args.schedule !== undefined && args.schedule !== c.schedule)
      )
        conflict();
      if (action === "review" && args.decision === "approve" && !routine(c))
        requireRole(actor, "leadership");
      if (c.state === "published" || c.state === "rejected")
        conflict("Start a new revision from the current record.");
      if (
        c.state === "scheduled" &&
        (await readSnapshot(root)).id ===
          (
            await db.query(
              "select id from jobs where change_id=$1 and state='queued'",
              [id],
            )
          ).rows[0]?.id
      )
        conflict("Activation in progress.");
      if (await stale(db, c))
        conflict("Another revision went live. Start from the latest record.");
      const now = new Date();
      let state = c.state,
        version = c.version,
        earliest = c.earliest,
        comment = args.comment || null,
        job: string | null = null;
      if (action === "edit") {
        const data = draftInput.parse(args.data);
        version++;
        state = "draft";
        earliest = null;
        await db.query(
          "insert into revisions(change_id,version,data) values($1,$2,$3)",
          [id, version, data],
        );
        await db.query("update changes set reviewer=null where id=$1", [id]);
      } else if (action === "submit") {
        if (!["draft", "returned"].includes(c.state)) conflict();
        validate(c, now);
        await checkDependencies(db, c, now, true);
        state = "review";
      } else if (action === "review") {
        if (c.state !== "review") conflict();
        const decision = z
          .enum(["approve", "reject", "return"])
          .parse(args.decision);
        if (decision !== "approve" && !comment)
          throw new Problem(
            422,
            "Explain the changes requested or the reason for rejection.",
          );
        state =
          decision === "approve"
            ? "approved"
            : decision === "return"
              ? "returned"
              : "rejected";
        if (state === "approved") {
          earliest = args.earliest ? new Date(args.earliest) : now;
          validate(c, earliest > now ? earliest : now);
          await checkDependencies(db, c, earliest > now ? earliest : now);
          await db.query("update changes set reviewer=$2 where id=$1", [
            id,
            actor.username,
          ]);
        }
        await db.query(
          "insert into reviews(change_id,version,actor,role,decision,comment,earliest) values($1,$2,$3,$4,$5,$6,$7)",
          [
            id,
            version,
            actor.username,
            actor.role,
            decision,
            comment,
            earliest,
          ],
        );
      } else {
        if (!["approved", "scheduled", "held"].includes(c.state))
          conflict("A current approval is required.");
        state = "approved";
      }
      if (action === "edit" || action === "release")
        await db.query(
          "update jobs set state='cancelled' where change_id=$1 and state='queued'",
          [id],
        );
      const releasing =
        state === "approved" &&
        (action === "release" ? !args.hold : args.immediate || args.at);
      if (releasing) {
        const due = args.at ? new Date(args.at) : now;
        if (!earliest || due < earliest)
          conflict("Publishing earlier needs a new approval.");
        if (args.at && due < now)
          throw new Problem(422, "Select a future time in IST.");
        validate(c, due);
        await checkDependencies(db, c, due);
        state = "scheduled";
        job = randomUUID();
        await db.query(
          "insert into jobs(id,change_id,version,schedule,due,publisher,mode) values($1,$2,$3,$4,$5,$6,$7)",
          [
            job,
            id,
            version,
            c.schedule + 1,
            due,
            actor.username,
            args.at
              ? "scheduled"
              : action === "review"
                ? "immediate"
                : "manual",
          ],
        );
      }
      const schedule =
        c.schedule + (job || action === "release" || action === "edit" ? 1 : 0);
      await db.query(
        "update changes set version=$2,state=$3,comment=$4,earliest=$5,schedule=$6,updated=now() where id=$1",
        [id, version, state, comment, earliest, schedule],
      );
      await audit(
        db,
        actor.username,
        action + " · " + state,
        id + "/v" + version,
      );
      const out = { id, state, version, schedule, job };
      if (args.operation)
        await db.query("insert into receipts values($1,$2,$3,$4)", [
          actor.username,
          args.operation,
          fingerprint,
          out,
        ]);
      return out;
    });
    res.json(result);
  });
}
