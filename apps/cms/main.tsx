import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  FolderOpen,
  UsersRound,
  History,
  LogOut,
  Plus,
  ChevronRight,
} from "lucide-react";
import { api, date, type Draft, type Actor, type Run } from "./client";
import "./style.css";
function Brand() {
  return (
    <div className="brand">
      <img width="48" src="/rgipt.png" alt="" />
      <div>
        <strong>RGIPT</strong>
        <small>Career Development Cell</small>
      </div>
    </div>
  );
}
function Access({ run, revision }: { run: Run; revision: number }) {
  const [users, set] = useState<Actor[]>([]);
  useEffect(() => {
    api("users")
      .then(set)
      .catch(() => set([]));
  }, [revision]);
  return users.map((u) => (
    <article key={u.username + revision}>
      <h3>
        {u.username} · {u.role}
      </h3>
      {u.role === "student" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            run(
              () =>
                api("users/" + u.username + "/grants", {
                  sections: String(f.get("sections"))
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean),
                  active: f.has("active"),
                  expires: f.get("until")
                    ? new Date(f.get("until") + "T18:29:59Z").toISOString()
                    : null,
                }),
              "Access updated. Existing sessions ended.",
            );
          }}
        >
          <label>
            Section IDs, comma separated
            <input name="sections" defaultValue={u.sections.join(", ")} />
          </label>
          <label>
            Last day (IST)
            <input
              type="date"
              name="until"
              defaultValue={u.expires?.slice(0, 10)}
            />
          </label>
          <label>
            <input type="checkbox" name="active" defaultChecked={u.active} />{" "}
            Allow access
          </label>
          <button>Save access</button>
        </form>
      ) : null}
    </article>
  ));
}
function Editor({ run, actor }: { run: Run; actor: Actor }) {
  return (
    <article>
      <h2>New draft</h2>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          run(
            () =>
              api("changes", {
                section: f.get("section"),
                key: f.get("key"),
                data: { title: f.get("title") },
              }),
            "Draft saved.",
          );
        }}
      >
        <label>
          Section
          <select name="section">
            {(actor.role === "student"
              ? actor.sections
              : ["notices", "jais", "team"]
            ).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label>
          Record ID
          <input required name="key" pattern="[a-z0-9][a-z0-9_\\-]*" />
        </label>
        <label>
          Title
          <input name="title" required />
        </label>
        <button>Save draft</button>
      </form>
    </article>
  );
}
function App() {
  const [actor, login] = useState<Actor | null>(null),
    [rows, set] = useState<Draft[]>([]),
    [events, history] = useState<any[]>([]),
    [tab, show] = useState("Content"),
    [revision, refresh] = useState(0),
    [busy, pending] = useState(false),
    [error, fail] = useState(""),
    [message, notice] = useState("");
  useEffect(() => {
    api("me")
      .then(login)
      .catch(() => {});
    window.addEventListener("session-ended", () => {
      login(null);
      show("Content");
      set([]);
      history([]);
    });
  }, []);
  useEffect(() => {
    if (!actor) return;
    api(tab === "Activity" ? "audit" : "work")
      .then((result) => (tab === "Activity" ? history(result) : set(result)))
      .catch((e) => fail(e.message));
  }, [actor, revision, tab]);
  const run: Run = async (fn, success = "") => {
    pending(true);
    fail("");
    notice("");
    try {
      await fn();
      refresh((r) => r + 1);
      notice(success);
    } catch (e) {
      fail((e as Error).message);
    } finally {
      pending(false);
    }
  };
  const alert = error ? (
    <p role="alert">{error}</p>
  ) : message ? (
    <p role="status">{message}</p>
  ) : null;
  if (!actor)
    return (
      <main className="signin">
        <article>
          <Brand />
          <h1>CDC workspace</h1>
          <p>Sign in with your CDC editor account.</p>
          {alert}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const input = Object.fromEntries(new FormData(e.currentTarget));
              run(async () => login(await api("login", input)));
            }}
          >
            <label>
              Username
              <input name="username" autoComplete="username" required />
            </label>
            <label>
              Password
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                required
              />
            </label>
            <button disabled={busy}>
              Sign in <ChevronRight size={18} />
            </button>
          </form>
        </article>
      </main>
    );
  const admin = actor.role === "admin",
    student = actor.role === "student";
  return (
    <div className="shell">
      <aside>
        <Brand />
        <nav>
          {Object.entries({
            Content: FolderOpen,
            ...(!student ? { Activity: History } : {}),
            ...(admin ? { Access: UsersRound } : {}),
          }).map(([name, Icon]) => (
            <button
              key={name}
              className="plain"
              aria-current={tab === name ? "page" : undefined}
              onClick={() => {
                fail("");
                notice("");
                show(name);
              }}
            >
              <Icon size={18} />
              {name}
            </button>
          ))}
        </nav>
        <footer>
          <b>{actor.username}</b>
          <small>{actor.role}</small>
          <button
            className="plain"
            onClick={() =>
              run(async () => {
                await api("logout", {});
                location.reload();
              })
            }
          >
            <LogOut size={16} />
            Sign out
          </button>
        </footer>
      </aside>
      <main aria-busy={busy}>
        <header>
          <div>
            <small>Private workspace</small>
            <h1>{tab}</h1>
          </div>
          <button onClick={() => show("New draft")}>
            <Plus size={18} />
            New draft
          </button>
        </header>
        {alert}
        {tab === "Access" ? (
          <Access run={run} revision={revision} />
        ) : tab === "Activity" ? (
          <article>
            {events.map((e) => (
              <div className="row" key={e.id}>
                <strong>
                  {e.actor} · {e.action} · {e.target}
                </strong>
                <small>{date(e.created)}</small>
              </div>
            ))}
          </article>
        ) : tab === "New draft" ? (
          <Editor
            actor={actor}
            run={(fn, m) =>
              run(async () => {
                await fn();
                show("Content");
              }, m)
            }
          />
        ) : (
          <article>
            {!rows.length && (
              <p>No drafts yet. Create a draft to start a review.</p>
            )}
            {rows.map((item) => (
              <div className="row" key={item.id}>
                <div>
                  <small>
                    {item.section} · v{item.version}
                  </small>
                  <strong>{item.data.title || item.key}</strong>
                  <small>
                    {item.author} · {date(item.updated)}
                  </small>
                </div>
                <span>{item.state}</span>
              </div>
            ))}
          </article>
        )}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
