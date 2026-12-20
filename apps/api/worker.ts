import { blocked, checkDependencies } from "./directory.ts";
import { isDeepStrictEqual } from "node:util";
import {
  readRelease,
  readSnapshot,
  storeRelease,
  mediaKeys,
} from "@cdc/delivery";
import { audit, transaction, type DB } from "./db.ts";
import { stale } from "./workflow.ts";
import { project, validate, routine } from "./content.ts";
import { Problem } from "./policy.ts";

// One transaction per activation. A queued job has the same immutable ID as its snapshot.
export async function publishDue(pool: DB, root: string, now = new Date()) {
  return transaction(pool, async (db) => {
    await db.query("select pg_advisory_xact_lock(194183)");
    const current = await readSnapshot(root);
    const {
      rows: [c],
    } = await db.query(
      `select c.*,r.data,j.id as job,j.due,j.publisher,j.mode
 from jobs j join changes c on c.id=j.change_id and c.version=j.version and c.schedule=j.schedule
 join revisions r on r.change_id=c.id and r.version=c.version
 where j.state='queued' and c.state='scheduled' and j.due<=$1
 order by (j.id::text=$2) desc,j.due,j.id limit 1 for update of c,j`,
      [now, current.id],
    );
    if (!c) return false;
    async function stop(state: string) {
      await db.query("update jobs set state=$2 where id=$1", [c.job, state]);
      await db.query("update changes set state=$2,updated=now() where id=$1", [
        c.id,
        state,
      ]);
      await audit(db, "worker", state, c.job);
      return true;
    }
    const parent = current.id;
    if (current.id !== c.job) {
      if (await stale(db, c)) return stop("superseded");
      const roles = await db.query(
        `select username,role from users where active and (expires is null or expires>$1) and username=any($2)`,
        [now, [c.reviewer, c.publisher]],
      );
      const allowed = (name: string, rolesAllowed: string[]) =>
        roles.rows.some(
          (u) => u.username === name && rolesAllowed.includes(u.role),
        );
      const reviewers = routine(c)
        ? ["staff", "admin", "leadership"]
        : ["leadership"];
      if (
        !c.earliest ||
        c.earliest > c.due ||
        (!(c.mode === "term-end" && c.data.retire) &&
          (!allowed(c.reviewer, reviewers) ||
            !allowed(
              c.publisher,
              c.mode === "manual" || c.publisher !== c.reviewer
                ? ["admin", "leadership"]
                : reviewers,
            )))
      )
        return stop("returned");
      try {
        validate(c, now);
      } catch (e) {
        if (e instanceof Problem && e.status === 422) return stop("expired");
        throw e;
      }
      if (now.getTime() - c.due.getTime() > 60000) {
        await audit(db, "worker", "missed deadline", c.job);
        if (routine(c)) return stop("held");
      }
      if (await blocked(root, c)) return stop("withdrawn");
      await db.query("savepoint projection");
      try {
        await checkDependencies(db, c, now);
        await project(db, root, current, c, now);
      } catch (e) {
        if (e instanceof Problem && [409, 422].includes(e.status)) {
          await db.query("rollback to savepoint projection");
          await db.query("update changes set comment=$2 where id=$1", [
            c.id,
            e.message,
          ]);
          return stop("returned");
        }
        throw e;
      }
      if (await blocked(root, c)) {
        await db.query("rollback to savepoint projection");
        return stop("withdrawn");
      }
      await storeRelease(root, { ...current, id: c.job });
    }
    await db.query("insert into releases(id,parent) values($1,$2)", [
      c.job,
      parent,
    ]);
    await db.query(
      "insert into published values($1,$2,$3,$4) on conflict(section,key) do update set change_id=excluded.change_id,version=excluded.version",
      [c.section, c.key, c.id, c.version],
    );
    return stop("published");
  });
}
export async function verifyLatest(pool: DB, root: string, origin: string) {
  const expected = await readRelease(root);
  const pending = await pool.query(
    "select id from releases where id::text=$1 and verified is null",
    [expected.id],
  );
  if (!pending.rowCount) return;
  const [page, json] = await Promise.all(
    ["/", "/release"].map((path) =>
      fetch(origin + path, {
        signal: AbortSignal.timeout(4000),
        cache: "no-store",
      }),
    ),
  );
  if (
    !page.ok ||
    !json.ok ||
    !(await page.text()).includes('data-release="' + expected.id + '"') ||
    !isDeepStrictEqual(await json.json(), expected)
  )
    throw Error("Delivery verification pending");
  const keys = mediaKeys(expected);
  for (let i = 0; i < keys.length; i += 6)
    await Promise.all(
      keys.slice(i, i + 6).map(async (key) => {
        const file = await fetch(origin + "/media/" + key, {
          headers: { Range: "bytes=0-0" },
          cache: "no-store",
          signal: AbortSignal.timeout(4000),
          redirect: "error",
        });
        if (file.status !== 206 || (await file.arrayBuffer()).byteLength !== 1)
          throw Error("Media verification pending");
      }),
    );
  await pool.query("update releases set verified=now() where id=$1", [
    expected.id,
  ]);
}
