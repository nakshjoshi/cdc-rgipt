import { randomUUID } from "node:crypto";
import { readdir, readFile, unlink } from "node:fs/promises";
import { join } from "node:path";
import { atomic, readSnapshot, schema, file } from "@cdc/delivery";
import { removeObject } from "./assets.ts";
import { audit, transaction, type DB } from "./db.ts";
import { checkDependencies, roles } from "./directory.ts";

// The approved last day authorises removal only. Recheck the exact appointment in the publisher.
export async function expireTerms(pool: DB, now = new Date()) {
  await transaction(pool, async (db) => {
    await db.query("select pg_advisory_xact_lock(194183)");
    const day = new Date(now.getTime() + 19800000).toISOString().slice(0, 10);
    const expired = await db.query(
      `select p.*,c.reviewer from published p join changes c on c.id=p.change_id
 join revisions r on r.change_id=c.id and r.version=p.version where p.section=any($1)
 and r.data->>'until'<$2 and not exists(select 1 from changes x join jobs j on x.id=j.change_id where x.base_id=c.id and j.mode='term-end' and j.state='queued')`,
      [roles, day],
    );
    for (const row of expired.rows) {
      const {
        rows: [item],
      } = await db.query(
        `insert into changes(author,section,key,base_id,earliest,reviewer,schedule,state) values($1,$2,$3,$4,$5,$1,1,'scheduled') returning *`,
        [row.reviewer, row.section, row.key, row.change_id, now],
      );
      const data = { retire: true };
      await db.query(
        "insert into revisions(change_id,version,data) values($1,1,$2)",
        [item.id, data],
      );
      await checkDependencies(db, { ...item, data }, now, true);
      await db.query(
        "insert into jobs(id,change_id,version,schedule,due,publisher,mode) values($1,$2,1,1,$3,$4,'term-end')",
        [randomUUID(), item.id, now, row.reviewer],
      );
      await audit(db, "worker", "end approved term", item.id);
    }
  });
}
// Only superseded snapshots are redacted. Keep separately approved roles and posters.
export async function purgeRetired(pool: DB, root: string) {
  return transaction(pool, async (db) => {
    await db.query("select pg_advisory_xact_lock(194183)");
    const { rows } = await db.query("select * from purge_queue for update");
    if (!rows.length) return;
    const active = await readSnapshot(root);
    const folder = join(root, "releases");
    for (const name of await readdir(folder)) {
      if (!name.endsWith(".json") || name === active.id + ".json") continue;
      const path = join(folder, name);
      const old = schema.parse(JSON.parse(await readFile(path, "utf8")));
      const keep = old.contacts.filter(
        (c) =>
          !rows.some((r) => c.person === r.person && c.id === r.appointment),
      );
      if (keep.length !== old.contacts.length)
        await atomic(path, { ...old, contacts: keep });
    }
    for (const row of rows) {
      for (const key of row.files) {
        const safe = file.parse(key);
        if (active.contacts.some((c) => c.portrait === safe))
          throw Error("Current portrait still in use");
        await unlink(join(root, "objects", safe)).catch((e) => {
          if (e.code !== "ENOENT") throw e;
        });
        await removeObject(safe);
      }
      await db.query(
        "delete from purge_queue where person=$1 and appointment=$2",
        [row.person, row.appointment],
      );
      await audit(
        db,
        "worker",
        "portrait and history cleanup",
        row.appointment,
      );
    }
  });
}
