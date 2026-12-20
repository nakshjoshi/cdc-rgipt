import { withdraw } from "../packages/delivery/index.ts";
import { resolve } from "node:path";
const [group, id, field] = process.argv.slice(2);
if (!group || !id) throw Error("Usage: npm run withdraw -- posts orbit-design");
await withdraw(
  resolve(process.env.CDC_ROOT || ".cdc-preview"),
  group,
  id,
  field,
);
console.log("Withdrawal recorded", new Date().toISOString());
