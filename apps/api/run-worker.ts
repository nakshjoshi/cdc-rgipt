import { setTimeout as sleep } from "node:timers/promises";
import { database, migrate } from "./db.ts";
import { publishDue, verifyLatest } from "./worker.ts";
const pool = database(),
  root = process.env.CDC_ROOT!;
await migrate(pool);
for (;;) {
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
