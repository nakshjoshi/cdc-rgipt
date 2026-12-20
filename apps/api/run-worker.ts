import { expireTerms, purgeRetired } from "./retention.ts";
import { mirror } from "./routes.ts";
import { setTimeout as sleep } from "node:timers/promises";
import { database, migrate } from "./db.ts";
import { publishDue, verifyLatest } from "./worker.ts";
const pool = database(),
  root = process.env.CDC_ROOT!;
await migrate(pool);
let nextCheck = 0;
for (;;) {
  if (Date.now() >= nextCheck) {
    nextCheck = Date.now() + 10000;
    try {
      await expireTerms(pool);
      await mirror(pool, root);
      await purgeRetired(pool, root);
    } catch (e) {
      console.error(
        "CDC retention check failed",
        e instanceof Error ? e.name : "unknown",
      );
    }
  }
  try {
    const changed = await publishDue(pool, root);
    if (process.env.CDC_PREVIEW)
      await verifyLatest(pool, root, process.env.CDC_PREVIEW);
    if (changed) continue;
  } catch (e) {
    console.error(
      "Publication or verification failed",
      e instanceof Error ? e.name : "Error",
    );
  }
  await sleep(2000);
}
