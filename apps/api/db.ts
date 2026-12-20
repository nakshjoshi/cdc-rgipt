import pg from "pg";
import { readFile, readdir } from "node:fs/promises";
import { hash } from "bcryptjs";

export type DB = pg.Pool;
export type Client = pg.PoolClient;
export function database(schema = "public") {
  if (!process.env.DATABASE_URL) throw Error("DATABASE_URL is required");
  if (!/^[a-z0-9_]+$/.test(schema)) throw Error("Invalid schema");
  return new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    options: "-c search_path=" + schema,
  });
}
export async function transaction<T>(
  pool: DB,
  fn: (client: Client) => Promise<T>,
) {
  const db = await pool.connect();
  try {
    await db.query("begin");
    const result = await fn(db);
    await db.query("commit");
    return result;
  } catch (e) {
    await db.query("rollback");
    throw e;
  } finally {
    db.release();
  }
}
export async function migrate(pool: DB) {
  const dir = new URL(".", import.meta.url);
  await transaction(pool, async (db) => {
    await db.query("select pg_advisory_xact_lock(194182)");
    await db.query(
      "create table if not exists migrations (name text primary key, applied timestamptz default now())",
    );
    for (const name of (await readdir(dir))
      .filter((f) => /^\d+-.+\.sql$/.test(f))
      .sort()) {
      if (
        (await db.query("select 1 from migrations where name=$1", [name]))
          .rowCount
      )
        continue;
      await db.query(await readFile(new URL(name, dir), "utf8"));
      await db.query("insert into migrations(name) values($1)", [name]);
    }
  });
}
export async function seed(
  pool: DB,
  accounts: Record<string, string>,
  rounds = 12,
) {
  for (const role of ["admin", "leadership", "student", "staff"]) {
    if (
      !(await pool.query("select 1 from users where username=$1", [role]))
        .rowCount
    )
      await pool.query(
        "insert into users(username,role,password_hash,sections) values($1,$1,$2,$3) on conflict do nothing",
        [
          role,
          await hash(accounts[role], rounds),
          role === "student" ? ["notices", "jais"] : [],
        ],
      );
  }
}
export async function audit(
  db: DB | Client,
  actor: string,
  action: string,
  target: string | number,
) {
  await db.query("insert into audit(actor,action,target) values($1,$2,$3)", [
    actor,
    action,
    target,
  ]);
}
