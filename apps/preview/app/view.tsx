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
                <p>{p.programme}</p>
                <a href={"/media/" + p.thumb}>Thumbnail</a>
              </article>
            ))}
          </div>
        </section>
      )}
      {data.contacts.map((c) => (
        <section key={c.id}>
          <h3>{c.name}</h3>
          {c.email && <a href={"mailto:" + c.email}>{c.email}</a>}
          {c.phone && (
            <a href={"tel:" + c.phone.replaceAll(" ", "")}>{c.phone}</a>
          )}
        </section>
      ))}
    </main>
  );
}
