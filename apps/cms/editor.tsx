import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { api, date, type Draft, type Run, type Actor } from "./client";

export const time = (value: string) =>
  value ? new Date(value + "+05:30").toISOString() : undefined;
function local(iso: string) {
  return iso
    ? new Date(Date.parse(iso) + 19800000).toISOString().slice(0, 16)
    : "";
}
function act(item: Draft, action: string, fields: object = {}) {
  return api("changes/" + item.id + "/" + action, {
    version: item.version,
    schedule: item.schedule,
    operation: crypto.randomUUID(),
    ...fields,
  });
}
import { RecordFields, sections, Impact } from "./records";
const title = (row: Draft) =>
  row.data.title || row.data.name || row.data.company || row.key;
export function Editor({
  run,
  actor,
  item,
}: {
  run: Run;
  actor: Actor;
  item?: Draft;
}) {
  const available = Object.keys(sections).filter(
    (k) =>
      actor.role !== "student" ||
      (actor.sections.includes(k) && !["contact", "people"].includes(k)),
  );
  const [section, choose] = useState(item?.section || available[0]);
  const data = item?.data || {};
  const [record, setRecord] = useState(item?.key || "");
  const editing = item && item.state !== "published";
  if (!section) return <article>No editable sections are assigned.</article>;
  return (
    <article>
      <h2>
        {editing ? "Revise draft" : item ? "New revision" : "Create a draft"}
      </h2>
      {editing && (
        <p>
          Saving a revision cancels any scheduled release and requires a new
          review.
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          run(async () => {
            const fields: Record<string, unknown> = Object.fromEntries(
              [...f.entries()].filter(
                ([key, value]) => key !== "key" && value !== "",
              ),
            );
            for (const name of ["deadline", "expires"])
              if (fields[name]) fields[name] = time(String(fields[name]));
            if (section === "documents") fields.uses = f.getAll("uses");
            if (fields.retire) {
              for (const k of Object.keys(fields)) delete fields[k];
              fields.retire = true;
            }
            if (editing) await act(item, "edit", { data: fields });
            else
              await api("changes", {
                section,
                key: item?.key || f.get("key"),
                data: fields,
              });
          }, "Draft saved. Submit the saved version for review when ready.");
        }}
      >
        {!item && (
          <>
            <label>
              Content type
              <select value={section} onChange={(e) => choose(e.target.value)}>
                {available.map((k) => (
                  <option key={k} value={k}>
                    {sections[k]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Record ID
              <input
                required
                name="key"
                onChange={(e) => setRecord(e.target.value)}
                maxLength={80}
                pattern="[a-z0-9][a-z0-9_\-]*"
                placeholder="e.g. interview-workshop"
              />
            </label>
          </>
        )}
        {["notices", "contact"].includes(section) ? (
          <>
            <label>
              Title
              <input name="title" defaultValue={data.title} required />
            </label>
            {section === "notices" ? (
              <>
                <label>
                  Details
                  <textarea name="body" defaultValue={data.body} />
                </label>
                <label>
                  Registration or information link
                  <input
                    type="url"
                    name="href"
                    defaultValue={data.href}
                    required
                    placeholder="https://…"
                  />
                </label>
                <div className="columns">
                  <label>
                    Registration deadline (IST, optional)
                    <input
                      type="datetime-local"
                      name="deadline"
                      defaultValue={local(data.deadline)}
                    />
                  </label>
                  <label>
                    Remove notice on (IST)
                    <input
                      type="datetime-local"
                      name="expires"
                      required
                      defaultValue={local(data.expires)}
                    />
                  </label>
                </div>
              </>
            ) : (
              <label>
                Inbox address
                <input
                  name="email"
                  type="email"
                  defaultValue={data.email}
                  required
                />
              </label>
            )}
          </>
        ) : (
          <RecordFields
            section={section}
            data={data}
            record={record}
            key={section}
            canRetire={!!item}
          />
        )}
        <button>Save draft</button>
      </form>
    </article>
  );
}
function Review({ actor, item, run }: { actor: Actor; item: Draft; run: Run }) {
  const [editing, edit] = useState(false),
    [mode, select] = useState("immediate");
  const staff = actor.role !== "student",
    routine = item.section === "notices";
  const approve = staff && (routine || actor.role === "leadership");
  const publishing =
    ["approved", "held", "scheduled"].includes(item.state) &&
    ["leadership", "admin"].includes(actor.role);
  const review = item.state === "review" && staff;
  const send = (action: string, fields: object, msg: string) =>
    run(() => act(item, action, fields), msg);
  const previous = item.previous || {};
  return (
    <div className="review">
      <p>
        Record <b>{item.key}</b> ·{" "}
        {routine ? "CDC staff review" : "Leadership approval required"}
      </p>
      <Impact item={item} actor={actor} run={run} />
      {item.comment && (
        <p className="note">Reviewer feedback · {item.comment}</p>
      )}
      {item.earliest && (
        <p>
          Cleared by {item.reviewer} · Earliest release {date(item.earliest)}
        </p>
      )}
      {item.due && item.state === "scheduled" && (
        <p>Scheduled for {date(item.due)}</p>
      )}
      {item.activated && (
        <p>
          Published {date(item.activated)} ·{" "}
          {item.verified
            ? "Verified " + date(item.verified)
            : "Verification pending"}
        </p>
      )}
      <div className="columns">
        {[
          ...new Set([...Object.keys(previous), ...Object.keys(item.data)]),
        ].map((k) => (
          <div key={k}>
            <small>
              {{
                asset: "File version",
                alt: "Image description",
                phoneMode: "Phone visibility",
                emailMode: "Email visibility",
                portraitMode: "Portrait visibility",
                uses: "Locations",
              }[k] || k}
            </small>
            {previous[k] && previous[k] !== item.data[k] && (
              <del>{String(previous[k])}</del>
            )}
            <div>
              {["expires", "deadline"].includes(k) && item.data[k]
                ? date(item.data[k])
                : k === "asset"
                  ? String(item.data[k] || "Removed").slice(0, 8)
                  : String(item.data[k] ?? "Removed")}
            </div>
          </div>
        ))}
      </div>
      <div className="actions">
        {!["rejected", "superseded"].includes(item.state) &&
          (item.state !== "published" || item.current) && (
            <button className="plain" onClick={() => edit(!editing)}>
              {editing
                ? "Close editor"
                : item.state === "published"
                  ? "Create revision"
                  : "Edit draft"}
            </button>
          )}
        {["draft", "returned"].includes(item.state) && (
          <button onClick={() => send("submit", {}, "Submitted for review.")}>
            Submit for review
          </button>
        )}
      </div>
      {editing ? (
        <Editor
          item={item}
          actor={actor}
          run={(fn, msg) =>
            run(async () => {
              await fn();
              edit(false);
            }, msg)
          }
        />
      ) : (
        (review || publishing) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const decision =
                (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                  "value",
                ) || "approve";
              const releasing = decision === "approve";
              const fields = {
                decision: review ? decision : undefined,
                comment: String(f.get("comment") || ""),
                earliest:
                  review && releasing
                    ? time(String(f.get("earliest") || ""))
                    : undefined,
                hold: mode === "hold",
                immediate: mode === "immediate",
                at:
                  mode === "schedule" && releasing
                    ? time(String(f.get("at")))
                    : undefined,
              };
              send(
                review ? "review" : "release",
                fields,
                !releasing
                  ? "Decision recorded."
                  : mode === "hold"
                    ? "Approved version held."
                    : "Queued for publication.",
              );
            }}
          >
            {review && (
              <label>
                Review notes
                <input
                  name="comment"
                  placeholder="Required for a return or rejection"
                />
              </label>
            )}
            {review && approve && (
              <label>
                Earliest approved time (IST, optional)
                <input type="datetime-local" name="earliest" />
              </label>
            )}
            {(approve || publishing) && (
              <>
                <label>
                  Publication
                  <select value={mode} onChange={(e) => select(e.target.value)}>
                    <option value="immediate">Publish now</option>
                    <option value="schedule">Schedule</option>
                    <option value="hold">Hold for manual release</option>
                  </select>
                </label>
                {mode === "schedule" && (
                  <label>
                    Release at (IST)
                    <input type="datetime-local" name="at" required />
                  </label>
                )}
              </>
            )}
            <div className="actions">
              {(approve || publishing) && (
                <button value="approve">
                  {review ? "Approve & " : ""}
                  {mode === "immediate"
                    ? "Publish now"
                    : mode === "hold"
                      ? "Hold"
                      : "Schedule"}
                </button>
              )}
              {review && (
                <>
                  <button value="return" formNoValidate className="plain">
                    Request changes
                  </button>
                  <button value="reject" formNoValidate className="plain">
                    Reject
                  </button>
                </>
              )}
            </div>
          </form>
        )
      )}
    </div>
  );
}
export function Queue({
  rows,
  actor,
  run,
  refresh,
}: {
  rows: Draft[];
  actor: Actor;
  run: Run;
  refresh: () => void;
}) {
  const [filter, pick] = useState("All"),
    [query, search] = useState("");
  const visible = rows.filter(
    (r) =>
      (filter === "All" || filter === r.state) &&
      [
        r.section,
        r.key,
        title(r),
        r.author,
        r.data.department,
        r.data.branch,
        r.data.role,
        r.data.person,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  return (
    <>
      <div className="filters">
        <input
          type="search"
          aria-label="Search drafts"
          placeholder="Search by title, section or author"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <select
          aria-label="Filter by status"
          value={filter}
          onChange={(e) => pick(e.target.value)}
        >
          {[
            "All",
            "draft",
            "review",
            "returned",
            "approved",
            "scheduled",
            "published",
            "held",
            "expired",
            "rejected",
            "superseded",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button
          onClick={refresh}
          aria-label="Refresh content"
          className="plain"
        >
          <RefreshCw size={18} />
        </button>
      </div>
      <article>
        {!visible.length && (
          <p>
            {rows.length
              ? "No matching records."
              : "No drafts yet. Create one to start a review."}
          </p>
        )}
        {visible.map((item) => (
          <details
            key={[item.id, item.version, item.state, item.schedule].join("-")}
          >
            <summary className="row">
              <div>
                <small>
                  {sections[item.section] || item.section} · v{item.version}
                </small>
                <strong>{title(item)}</strong>
                <small>
                  {item.author} · {date(item.updated)}
                </small>
              </div>
              <span>
                {item.state === "published" && !item.current
                  ? "replaced"
                  : item.state}
              </span>
            </summary>
            <Review actor={actor} item={item} run={run} />
          </details>
        ))}
      </article>
    </>
  );
}
