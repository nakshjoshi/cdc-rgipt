"use client";
import { useEffect, useState } from "react";
import type { Release } from "@cdc/delivery";
import { ThemeToggle } from "../../web/components/theme-toggle";
export default function View({ initial }: { initial: Release | null }) {
  const [data, set] = useState(initial);
  useEffect(() => {
    let running = false,
      alive = true;
    async function update() {
      if (running) return;
      running = true;
      try {
        const res = await fetch("/release", {
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        });
        const next = res.ok ? await res.json() : null;
        if (alive) set(next);
      } catch {
        if (alive) set(null);
      } finally {
        running = false;
      }
    }
    const timer = setInterval(update, 15000);
    window.addEventListener("pageshow", update);
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("pageshow", update);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  if (!data)
    return (
      <main className="wrap section">
        <h2>Preview unavailable</h2>
        <p>Waiting for a verified release.</p>
      </main>
    );
  return (
    <main className="wrap demo" data-release={data.id}>
      <div className="heading-row">
        <strong>RGIPT · Career Development Cell</strong>
        <ThemeToggle />
      </div>
      <p className="eyebrow">Publication preview · Sample data</p>
      {data.notices.length > 0 && (
        <section>
          <h2>Notices</h2>
          {data.notices.map((n) => (
            <article key={n.id}>
              <h3>
                <a href={n.href}>{n.title}</a>
              </h3>
              {n.body && <p>{n.body}</p>}
              <p>
                {n.deadline ? "Register by" : "Open until"}{" "}
                {new Date(n.deadline || n.expires).toLocaleString("en-IN", {
                  timeZone: "Asia/Kolkata",
                  dateStyle: "medium",
                  timeStyle: "short",
                })}{" "}
                IST
              </p>
            </article>
          ))}
        </section>
      )}
      {data.inboxes.map((n) => (
        <section key={n.id}>
          <h3>{n.title}</h3>
          <a href={"mailto:" + n.email}>{n.email}</a>
        </section>
      ))}
      {data.posts.length > 0 && (
        <section>
          <h2>Placement highlights</h2>
          <div className="sample-posts">
            {data.posts.map((p) => (
              <article key={p.id}>
                <a href={"/media/" + p.original}>
                  <img
                    src={"/media/" + p.original}
                    alt={p.alt}
                    width={800}
                    height={800}
                  />
                </a>
                <h3>{p.company}</h3>
                <p>
                  {[p.programme, p.cohort, p.category]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
                {p.caption && <p>{p.caption}</p>}
                <a href={"/media/" + p.thumb}>Thumbnail</a>
              </article>
            ))}
          </div>
        </section>
      )}

      {(["quick-links", "students"] as const).map((use) => {
        const docs = data.documents.filter((d) => d.uses.includes(use));
        return (
          docs.length > 0 && (
            <section key={use}>
              <h2>
                {use === "students" ? "Student resources" : "Quick links"}
              </h2>
              {docs.map((d) => (
                <article className="doc" key={d.id}>
                  <div>
                    <a href={"/media/" + d.file}>{d.title} · PDF</a>
                    <small>
                      {d.campus} · {d.year}
                    </small>
                  </div>
                  <a href={d.source}>Official source ↗</a>
                </article>
              ))}
            </section>
          )
        );
      })}
      {(["team", "coordinators", "jais"] as const).map((group) => {
        const rows = data.contacts.filter(
          (c) => (c.section || "team") === group,
        );
        return (
          rows.length > 0 && (
            <section key={group}>
              <h2>
                {
                  {
                    team: "CDC team",
                    coordinators: "Student coordinators",
                    jais: "Jais internships",
                  }[group]
                }
              </h2>
              <div className="directory-cards">
                {rows.map((c) => (
                  <article key={c.id}>
                    {c.portrait && (
                      <img
                        width={84}
                        height={84}
                        src={"/media/" + c.portrait}
                        alt={c.alt}
                      />
                    )}
                    <h3>{c.name}</h3>
                    <p>{[c.role, c.campus].filter(Boolean).join(" · ")}</p>
                    <p>
                      {[c.department, c.branch]
                        .filter((v, i, all) => v && all.indexOf(v) === i)
                        .join(" / ")}
                    </p>
                    {c.mailbox && (
                      <a href={"mailto:" + c.mailbox}>{c.mailbox}</a>
                    )}
                    {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
                    {c.phone && (
                      <a href={"tel:" + c.phone.replaceAll(" ", "")}>
                        {c.phone}
                      </a>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )
        );
      })}
    </main>
  );
}
