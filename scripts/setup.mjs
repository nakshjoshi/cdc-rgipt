import { hash } from "bcryptjs";
import { mkdir, writeFile, readFile, appendFile } from "node:fs/promises";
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

if (
  !(await readFile(".cdc-dev/local.env", "utf8")).includes("CDC_S3_ENDPOINT=")
) {
  const key = secret();
  await writeFile(
    ".cdc-dev/storage.json",
    JSON.stringify({
      identities: [
        {
          name: "cdc",
          credentials: [{ accessKey: "cdc-local", secretKey: key }],
          actions: ["Admin", "Read", "Write", "List"],
        },
      ],
    }),
    { mode: 0o600, flag: "wx" },
  );
  await appendFile(
    ".cdc-dev/local.env",
    [
      "CDC_S3_ENDPOINT=http://127.0.0.1:58338",
      "CDC_S3_ACCESS=cdc-local",
      "CDC_S3_SECRET=" + key,
      "CDC_S3_BUCKET=cdc-media",
      "CDC_S3_REGION=us-east-1",
    ].join("\n") + "\n",
  );
}

const local = { admin: secret(), leadership: secret() };
await writeFile(
  ".cdc-dev/emergency-login.json",
  JSON.stringify(local, null, 2),
  { flag: "wx", mode: 0o600 },
).catch((e) => {
  if (e.code !== "EEXIST") throw e;
});
const operators = JSON.parse(
  await readFile(".cdc-dev/emergency-login.json", "utf8"),
);
const registry = {};
for (const [role, password] of Object.entries(operators))
  registry[role] = { role, hash: await hash(password, 12) };
await writeFile(".cdc-dev/operators.json", JSON.stringify(registry, null, 2), {
  flag: "wx",
  mode: 0o600,
}).catch((e) => {
  if (e.code !== "EEXIST") throw e;
});
