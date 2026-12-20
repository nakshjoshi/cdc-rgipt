import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  CreateBucketCommand,
  HeadBucketCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { createHash, randomUUID } from "node:crypto";
import { mkdir, writeFile, rename } from "node:fs/promises";
import { join } from "node:path";
import { spawn } from "node:child_process";
import sharp from "sharp";
import { PDFDocument } from "pdf-lib";
import { z } from "zod";
import express, { type Router } from "express";
import { id } from "@cdc/delivery";
import { type Client, type DB, transaction, audit } from "./db.ts";
import { Problem, requireRole, checkSection, type Actor } from "./policy.ts";

const config = process.env;
const Bucket = config.CDC_S3_BUCKET;
const storage = new S3Client({
  region: config.CDC_S3_REGION || "us-east-1",
  endpoint: config.CDC_S3_ENDPOINT,
  forcePathStyle: !!config.CDC_S3_ENDPOINT,
  credentials: config.CDC_S3_ACCESS
    ? {
        accessKeyId: config.CDC_S3_ACCESS,
        secretAccessKey: config.CDC_S3_SECRET!,
      }
    : undefined,
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
  maxAttempts: 3,
});
export async function ensureBucket() {
  if (!Bucket)
    throw new Problem(503, "Private file storage is not configured.");
  try {
    await storage.send(new HeadBucketCommand({ Bucket }));
  } catch (e) {
    if (
      config.NODE_ENV === "production" ||
      !config.CDC_S3_ENDPOINT?.startsWith("http://127.0.0.1:") ||
      (e as any).$metadata?.httpStatusCode !== 404
    )
      throw e;
    await storage.send(new CreateBucketCommand({ Bucket }));
  }
}
const checksum = (bytes: Uint8Array) =>
  createHash("sha256").update(bytes).digest("hex");
const fileName = (a: Asset, thumb = false) =>
  a.id +
  (thumb ? "-thumb.webp" : a.mime === "application/pdf" ? ".pdf" : ".webp");
type Asset = {
  id: string;
  section: string;
  key: string;
  mime: string;
  original_hash: string;
  thumb_hash?: string;
  valid_until: Date | null;
  reference?: string;
  retired: boolean;
};
const keyFor = (name: string) => "private/versions/" + name;
async function fetchAsset(a: Asset, thumb = false) {
  const result = await storage
    .send(new GetObjectCommand({ Bucket, Key: keyFor(fileName(a, thumb)) }))
    .catch((error) => {
      if (error.name === "NoSuchKey" || error.$metadata?.httpStatusCode === 404)
        throw new Problem(
          409,
          "Approved file is missing. Upload and clear a replacement.",
        );
      throw error;
    });
  const bytes = await result.Body!.transformToByteArray();
  if (checksum(bytes) !== (thumb ? a.thumb_hash : a.original_hash))
    throw new Problem(
      409,
      "Stored file no longer matches its reviewed checksum.",
    );
  return Buffer.from(bytes);
}
export async function removeObject(name: string) {
  await storage.send(new DeleteObjectCommand({ Bucket, Key: keyFor(name) }));
}
export async function assetFor(
  db: Client,
  section: string,
  key: string,
  asset: string,
  at: Date,
) {
  const {
    rows: [a],
  } = await db.query<Asset>(
    "select * from assets where id=$1 and section=$2 and key=$3 and not retired",
    [asset, section, key],
  );
  if (!a?.reference)
    throw new Problem(
      422,
      "Staff must verify this file for this exact record before submission.",
    );
  if (a.valid_until && a.valid_until <= at)
    throw new Problem(422, "Permission to use this file has expired.");
  return a;
}
// Cache checksum-verified, approved derivatives. The read-only preview needs no S3 credential.
export async function stage(root: string, a: Asset, thumb = false) {
  const location = join(root, "objects");
  await mkdir(location, { recursive: true });
  const file = fileName(a, thumb);
  const bytes = await fetchAsset(a, thumb);
  const tmp = join(location, randomUUID() + ".part");
  await writeFile(tmp, bytes, { flag: "wx", mode: 0o600, flush: true });
  await rename(tmp, join(location, file));
  return file;
}
async function scan(body: Buffer) {
  if (!config.CDC_SCAN_COMMAND) {
    if (config.NODE_ENV === "production")
      throw new Problem(
        503,
        "Configure an upload scanner before accepting production files.",
      );
    return;
  }
  await new Promise<void>((resolve, reject) => {
    const proc = spawn(config.CDC_SCAN_COMMAND!, ["-"], {
      stdio: ["pipe", "ignore", "ignore"],
      timeout: 30000,
    });
    proc.once("error", () => reject(new Problem(503, "Scanner unavailable.")));
    proc.once("close", (code) =>
      code === 0
        ? resolve()
        : reject(new Problem(422, "File failed the upload scan.")),
    );
    proc.stdin.on("error", () =>
      reject(new Problem(503, "Scanner unavailable.")),
    );
    proc.stdin.end(body);
  });
}
async function normalise(body: Buffer, document: boolean) {
  if (!Buffer.isBuffer(body) || !body.length)
    throw new Problem(422, "Select a file.");
  await scan(body);
  try {
    if (document) {
      if (
        !body.subarray(0, 5).equals(Buffer.from("%PDF-")) ||
        !body.subarray(-1024).includes("%%EOF")
      )
        throw Error();
      const pdf = await PDFDocument.load(body, {
        throwOnInvalidObject: true,
        updateMetadata: false,
      });
      if (
        !pdf.getPageCount() ||
        pdf.isEncrypted ||
        pdf.context
          .enumerateIndirectObjects()
          .some(([, obj]) =>
            /\/(JavaScript|JS|OpenAction|RichMedia|Launch|EmbeddedFile|XFA|SubmitForm|AA)\b/.test(
              obj.toString(),
            ),
          )
      )
        throw Error();
      return { mime: "application/pdf", original: body, thumb: null };
    }
    const image = sharp(body, {
      limitInputPixels: 32000000,
      failOn: "warning",
    });
    const meta = await image.metadata();
    if (
      !["jpeg", "webp", "png"].includes(meta.format) ||
      Number(meta.pages || 1) > 1
    )
      throw Error();
    const original = await image
      .rotate()
      .resize({
        width: 2400,
        height: 2400,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 93 })
      .toBuffer();
    const thumb = await sharp(original)
      .resize(256, 256, { fit: "inside", withoutEnlargement: true })
      .webp()
      .toBuffer();
    return { mime: "image/webp", original, thumb };
  } catch {
    throw new Problem(
      422,
      document
        ? "Select a valid, unencrypted PDF without active content."
        : "Select a valid JPEG, PNG or WebP photo up to 32 megapixels.",
    );
  }
}
export const permission = z.strictObject({
  reference: z.string().trim().min(1).max(200),
  until: z.iso.datetime().optional(),
});
export function assets(api: Router, pool: DB) {
  api.get("/assets", async (_, res) => {
    const a: Actor = res.locals.actor;
    const { rows } = await pool.query(
      `select id,section,key,owner,created,mime,bytes,checked_at,valid_until,
 case when $1 then reference end as reference,
 (select count(*) from published p join revisions r on p.change_id=r.change_id and r.version=p.version where r.data->>'asset'=assets.id::text) as live_uses
 from assets where not retired and ($1 or (owner=$2 and section=any($3))) order by created desc`,
      [a.role !== "student", a.username, a.sections],
    );
    res.json(rows);
  });
  api.get("/assets/:version/preview", async (req, res) => {
    const actor = res.locals.actor;
    const {
      rows: [asset],
    } = await pool.query("select * from assets where id=$1 and not retired", [
      z.uuid().parse(req.params.version),
    ]);
    if (!asset) throw new Problem(404, "File not found.");
    checkSection(actor, asset.section);
    if (actor.role === "student" && asset.owner !== actor.username)
      throw new Problem(403, "Not your file.");
    const thumb = !!asset.thumb_hash && req.query.thumb === "1";
    res
      .set("Content-Security-Policy", "default-src 'none'; sandbox")
      .type(asset.mime)
      .send(await fetchAsset(asset, thumb));
  });
  api.post("/assets/:version/clear", async (req, res) => {
    const a = res.locals.actor;
    requireRole(a, "staff", "admin", "leadership");
    const version = z.uuid().parse(req.params.version),
      input = permission.parse(req.body);
    await transaction(pool, async (db) => {
      const updated = await db.query(
        "update assets set checked_at=now(),reference=$2,checked_by=$3,valid_until=$4 where id=$1 and checked_at is null and not retired",
        [version, input.reference, a.username, input.until],
      );
      if (!updated.rowCount)
        throw new Problem(
          409,
          "This version is already checked or unavailable. Upload a new version.",
        );
      await audit(db, a.username, "asset clearance", version);
    });
    res.json({ ok: true });
  });
  api.post(
    "/assets/:section/:key",
    (req, res, next) => {
      checkSection(res.locals.actor, req.params.section);
      next();
    },
    express.raw({ type: "application/octet-stream", limit: "40mb" }),
    async (req, res) => {
      const actor = res.locals.actor;
      const section = z
        .enum(["posts", "team", "jais", "coordinators", "documents"])
        .parse(req.params.section);
      const key = id.parse(req.params.key);
      checkSection(actor, section);
      const { mime, original, thumb } = await normalise(
        req.body,
        section === "documents",
      );
      await ensureBucket();
      const version = randomUUID();
      const files = [
        { name: version + (thumb ? ".webp" : ".pdf"), body: original },
        ...(thumb ? [{ name: version + "-thumb.webp", body: thumb }] : []),
      ];
      for (const file of files)
        await storage.send(
          new PutObjectCommand({
            Bucket,
            Key: keyFor(file.name),
            Body: file.body,
            ContentType: mime,
            IfNoneMatch: "*",
          }),
        );
      await transaction(pool, async (db) => {
        await db.query(
          "insert into assets(id,section,key,owner,mime,bytes,original_hash,thumb_hash) values($1,$2,$3,$4,$5,$6,$7,$8)",
          [
            version,
            section,
            key,
            actor.username,
            mime,
            original.length,
            checksum(original),
            thumb && checksum(thumb),
          ],
        );
        await audit(db, actor.username, "upload", version);
      });
      res.status(201).json({ id: version });
    },
  );
}
