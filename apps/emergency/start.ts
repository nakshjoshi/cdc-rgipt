import { createControl } from "./control.ts";
import { resolve } from "node:path";
const origin = process.env.CDC_EMERGENCY || "http://127.0.0.1:3300";
createControl({
  origin,
  config: process.env.CDC_OPERATORS || ".cdc-dev/operators.json",
  root: process.env.CDC_ROOT || resolve(".cdc-preview"),
  publicOrigin: process.env.CDC_PREVIEW || "http://127.0.0.1:3100",
}).listen(Number(new URL(origin).port || 3300), "127.0.0.1", () =>
  console.log("Withdrawal control", origin),
);
