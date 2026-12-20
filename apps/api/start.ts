import { readFile } from "node:fs/promises";
import { createApp } from "./server.ts";
import { database, migrate, seed } from "./db.ts";
const pool = database(),
  dir = process.env.CDC_ROOT!,
  origin = process.env.CDC_ORIGIN!;
await migrate(pool);
if (
  process.env.NODE_ENV !== "production" &&
  new URL(origin).hostname === "127.0.0.1"
)
  await seed(
    pool,
    JSON.parse(await readFile(".cdc-dev/accounts.json", "utf8")),
  );
createApp(pool, dir, origin).listen(
  Number(new URL(origin).port || 3200),
  "127.0.0.1",
  () => console.log("CMS", origin),
);
