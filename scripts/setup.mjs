import { mkdir, writeFile } from "node:fs/promises";
import { randomBytes } from "node:crypto";
const secret = () => randomBytes(24).toString("base64url");
await mkdir(".cdc-dev", { recursive: true, mode: 0o700 });
const password = secret();
const accounts = Object.fromEntries(
  ["student", "staff", "admin", "leadership"].map((name) => [name, secret()]),
);
await writeFile(
  ".cdc-dev/local.env",
  [
    "CDC_DB_PASSWORD=" + password,
    "DATABASE_URL=postgres://cdc:" + password + "@127.0.0.1:55438/cdc",
    "CDC_ROOT=" + process.cwd() + "/.cdc-preview",
    "CDC_ORIGIN=http://127.0.0.1:3200",
    "CDC_PREVIEW=http://127.0.0.1:3100",
  ].join("\n") + "\n",
  { mode: 0o600, flag: "wx" },
).catch((e) => {
  if (e.code !== "EEXIST") throw e;
});
await writeFile(".cdc-dev/accounts.json", JSON.stringify(accounts, null, 2), {
  mode: 0o600,
  flag: "wx",
}).catch((e) => {
  if (e.code !== "EEXIST") throw e;
});
console.log(
  "Local credentials in .cdc-dev/accounts.json. Never use the development accounts in production.",
);
