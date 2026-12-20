import { draftInput } from "./content.ts";
import { directoryRoutes } from "./routes.ts";
import { assets } from "./assets.ts";
import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { createHash, randomBytes } from "node:crypto";
import { compare } from "bcryptjs";
import { parse, serialize } from "cookie";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { id } from "@cdc/delivery";
import { audit, transaction, type DB } from "./db.ts";

import { Problem, requireRole, checkSection, type Actor } from "./policy.ts";
import { workflow } from "./workflow.ts";
const digest = (input: string) =>
  createHash("sha256").update(input).digest("hex");
export function createApp(pool: DB, dir: string, origin: string) {
  const app = express();
  const api = express.Router();
  app.use(
    helmet({
      strictTransportSecurity: origin.startsWith("https:") ? undefined : false,
      contentSecurityPolicy: {
        directives: {
          "upgrade-insecure-requests": origin.startsWith("https:") ? [] : null,
        },
      },
    }),
  );
  app.use("/api/v1", api);
  api.use((req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (!["GET", "HEAD"].includes(req.method) && req.get("origin") !== origin)
      throw new Problem(403, "Invalid origin");
    next();
  });
  api.use(express.json({ limit: "512kb" }));
  api.post(
    "/login",
    rateLimit({ windowMs: 60000, limit: 12, skipSuccessfulRequests: true }),
    async (req, res) => {
      const { username, password } = z
        .object({ username: id, password: z.string().min(1).max(72) })
        .parse(req.body);
      const {
        rows: [u],
      } = await pool.query(
        "select * from users where username=$1 and active and (expires is null or expires>now())",
        [username],
      );
      if (!u || !(await compare(password, u.password_hash)))
        throw new Problem(401, "Sign-in failed.");
      const session = randomBytes(32).toString("hex");
      await pool.query(
        "insert into sessions values($1,$2,now()+ interval '8 hours')",
        [digest(session), username],
      );
      res.setHeader(
        "Set-Cookie",
        serialize("cdc", session, {
          httpOnly: true,
          sameSite: "strict",
          secure: origin.startsWith("https:"),
          path: "/api/v1",
          maxAge: 28800,
        }),
      );
      res.json({ username, role: u.role, sections: u.sections });
    },
  );
  api.use(async (req, res, next) => {
    const token = digest(parse(req.headers.cookie || "").cdc || "");
    const {
      rows: [user],
    } = await pool.query(
      "select username,role,sections from users join sessions using(username) where token=$1 and active and sessions.expires>now() and (users.expires is null or users.expires>now())",
      [token],
    );
    if (!user) throw new Problem(401, "Sign in to continue.");
    res.locals.actor = user as Actor;
    res.locals.token = token;
    next();
  });
  api.post("/logout", async (_, res) => {
    await pool.query("delete from sessions where token=$1", [res.locals.token]);
    res.clearCookie("cdc", { path: "/api/v1" }).json({ ok: true });
  });
  api.get("/me", (_, res) => {
    res.json(res.locals.actor);
  });
  api.get("/work", async (_, res) => {
    const a: Actor = res.locals.actor;
    const result = await pool.query(
      `select c.*,r.data,exists(select 1 from published latest where latest.change_id=c.id) as current,cl.checked_at,case when $1 then cl.reference end clearance,j.due,j.mode,l.activated,l.verified,case when $1 then old.data else null end as previous
 from changes c join revisions r on r.change_id=c.id and r.version=c.version
 left join clearances cl on cl.change_id=c.id and cl.version=c.version left join jobs j on j.change_id=c.id and j.schedule=c.schedule
 left join releases l on l.id=j.id
 left join changes b on b.id=c.base_id left join revisions old on old.change_id=b.id and old.version=b.version where ($1::boolean or (c.author=$2 and c.section=any($3))) order by c.updated desc`,
      [a.role !== "student", a.username, a.sections],
    );
    if (a.role === "student")
      for (const row of result.rows) {
        delete row.dependencies;
        delete row.clearance;
      }
    res.json(result.rows);
  });
  api.get("/users", async (_, res) => {
    requireRole(res.locals.actor, "admin");
    res.json(
      (
        await pool.query(
          "select username,active,sections,role,expires from users order by username",
        )
      ).rows,
    );
  });
  api.post("/users/:name/grants", async (req, res) => {
    const a = res.locals.actor;
    requireRole(a, "admin");
    const input = z
      .object({
        sections: z.array(id),
        active: z.boolean(),
        expires: z.iso.datetime().nullable().optional(),
      })
      .parse(req.body);
    await transaction(pool, async (db) => {
      const result = await db.query(
        "update users set sections=$2,active=$3,expires=$4 where username=$1 and role='student'",
        [req.params.name, input.sections, input.active, input.expires],
      );
      if (!result.rowCount) throw new Problem(404, "Unknown student");
      await db.query("delete from sessions where username=$1", [
        req.params.name,
      ]);
      await audit(db, a.username, "grants", req.params.name);
    });
    res.json({ ok: true });
  });
  api.get("/audit", async (_, res) => {
    requireRole(res.locals.actor, "admin", "leadership", "staff");
    res.json(
      (await pool.query("select * from audit order by id desc limit 250")).rows,
    );
  });
  api.post("/changes", async (req, res) => {
    const a: Actor = res.locals.actor;
    const { section, key, data } = z
      .object({ section: id, key: id, data: draftInput })
      .parse(req.body);
    checkSection(a, section);
    z.enum([
      "notices",
      "people",
      "team",
      "jais",
      "coordinators",
      "contact",
      "posts",
      "documents",
    ]).parse(section);
    const item = await transaction(pool, async (db) => {
      const {
        rows: [change],
      } = await db.query(
        "insert into changes(author,section,key,base_id) values($1,$2,$3,(select change_id from published where section=$2 and key=$3)) returning *",
        [a.username, section, key],
      );
      await db.query(
        "insert into revisions(change_id,version,data) values($1,1,$2)",
        [change.id, data],
      );
      await audit(db, a.username, "draft", change.id);
      return change;
    });
    res.status(201).json(item);
  });
  assets(api, pool);
  directoryRoutes(api, pool, dir);
  workflow(api, pool, dir);
  api.use((req, res) => {
    if (res.locals.actor.role === "student" && req.method !== "GET")
      throw new Problem(403, "Action restricted");
    res.sendStatus(404);
  });
  app.use(express.static("apps/cms/dist"));
  app.use((error: any, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof z.ZodError) {
      res.status(422).json({
        error: error.issues
          .map((i) => i.path.join(".") + " " + i.message)
          .join(", "),
      });
      return;
    }
    if (error instanceof Problem) {
      res.status(error.status).json({ error: error.message });
      return;
    }
    if (error.status === 400 || error.status === 413) {
      res.status(error.status).json({ error: "Invalid request" });
      return;
    }
    console.error("CDC service error", error.code || error.name);
    res
      .status(500)
      .json({ error: "The request failed. Check the service logs." });
  });
  return app;
}
