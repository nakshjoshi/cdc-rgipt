import React, { createContext, useContext, useState, useEffect } from "react";
import { api, date, type Actor, type Draft, type Run } from "./client";

export const sections: Record<string, string> = {
  notices: "Workshop notice",
  contact: "Recruiter inbox",
  people: "Shared profile",
  team: "CDC team appointment",
  jais: "Jais internship appointment",
  coordinators: "Student coordinator",
  posts: "Placement highlight",
  documents: "Document",
};
const assignments = ["team", "jais", "coordinators"];
const uploadTypes = ["posts", "documents", ...assignments];
type Person = {
  key: string;
  name: string;
  uses: string[];
  phone?: string;
  email?: string;
};
type Asset = {
  id: string;
  key: string;
  section: string;
  created: string;
  checked_at?: string;
  reference?: string;
  valid_until?: string;
  bytes: number;
  mime: string;
  live_uses: number;
};
type Library = {
  people: Person[];
  assets: Asset[];
  branches: { branch: string; department: string }[];
};
const LibraryContext = createContext<Library>({
  people: [],
  assets: [],
  branches: [],
});
export function LibraryProvider({
  actor,
  revision,
  children,
}: {
  actor: Actor;
  revision: number;
  children: React.ReactNode;
}) {
  const [files, set] = useState<Library>({
    people: [],
    assets: [],
    branches: [],
  });
  const [error, fail] = useState(false);
  useEffect(() => {
    let live = true;
    const eligible =
      actor.role !== "student" ||
      actor.sections.some((s) => assignments.includes(s));
    Promise.all([eligible ? api("people") : [], api("assets"), api("branches")])
      .then(([people, assets, branches]) => {
        if (live) {
          set({ people, assets, branches });
          fail(false);
        }
      })
      .catch(() => live && fail(true));
    return () => {
      live = false;
    };
  }, [revision, actor]);
  return (
    <LibraryContext.Provider value={files}>
      {error && (
        <p role="alert">
          Directory or file library unavailable. Refresh before editing.
        </p>
      )}
      {children}
    </LibraryContext.Provider>
  );
}
const preview = (id: string) =>
  "/api/v1/assets/" + encodeURIComponent(id) + "/preview";
export function RecordFields({
  section,
  data,
  record,
  canRetire,
}: {
  section: string;
  data: Draft["data"];
  record: string;
  canRetire: boolean;
}) {
  const { people, assets, branches } = useContext(LibraryContext);
  const [dept, assign] = useState<string>(data.department || "");
  const lists = React.useId();
  const [retire, end] = useState(!!data.retire),
    [asset, choose] = useState<string>(data.asset || "");
  const input = (
    label: string,
    name: string,
    required = false,
    type = "text",
  ) => (
    <label key={name}>
      {label}
      <input
        type={type}
        name={name}
        defaultValue={data[name]}
        required={required}
      />
    </label>
  );
  const list = assets.filter((a) => a.key === record && a.section === section);
  const profile = assignments.includes(section);
  return (
    <>
      {canRetire && profile && (
        <label>
          <input
            type="checkbox"
            name="retire"
            checked={retire}
            onChange={(e) => end(e.target.checked)}
          />{" "}
          Retire this appointment after approval
        </label>
      )}
      {retire ? (
        <p>
          Only essential service history will remain for a person with no other
          appointments. The directory photo and contact details will be removed.
        </p>
      ) : (
        <>
          {section === "people" && (
            <>
              <p>
                Save one profile for each person. Appointments control where
                approved details appear.
              </p>
              {input("Full name", "name", true)}
              <div className="columns">
                {input("Institute email", "email", false, "email")}
                {input("Phone", "phone", false, "tel")}
              </div>
              <p>
                Affected appointments ·{" "}
                {people.find((p) => p.key === record)?.uses.join(", ") ||
                  "None yet"}
              </p>
            </>
          )}
          {profile && (
            <>
              <label>
                Published profile
                <select
                  name="person"
                  required
                  defaultValue={data.person || ""}
                  key={people.length}
                >
                  <option value="">Choose a profile</option>
                  {people.map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.name} · {p.key}
                    </option>
                  ))}
                </select>
              </label>
              {!people.length && (
                <p>Publish a shared profile before adding an appointment.</p>
              )}
              <div className="columns">
                {input("Role", "role", true)}
                {input("Campus", "campus", true)}
                <label>
                  Department
                  <input
                    list={lists + "-departments"}
                    required={section === "coordinators"}
                    name="department"
                    value={dept}
                    onChange={(e) => assign(e.target.value)}
                  />
                </label>
                <datalist id={lists + "-departments"}>
                  {[...new Set(branches.map((r) => r.department))].map((k) => (
                    <option value={k} key={k} />
                  ))}
                </datalist>
                <label>
                  Branch
                  <input
                    list={lists + "-branches"}
                    name="branch"
                    required={section === "coordinators"}
                    defaultValue={data.branch}
                    onChange={(e) => {
                      const choice = branches.find(
                        (r) => r.branch === e.target.value,
                      );
                      if (choice) assign(choice.department);
                    }}
                  />
                </label>
                <datalist id={lists + "-branches"}>
                  {branches
                    .filter((r) => !dept || r.department === dept)
                    .map((r) => (
                      <option key={r.branch} value={r.branch} />
                    ))}
                </datalist>
                {input(
                  "Term starts",
                  "from",
                  section === "coordinators",
                  "date",
                )}
                {input("Last day", "until", section === "coordinators", "date")}
              </div>
              {input("Shared role inbox", "mailbox", false, "email")}
              <h3>Public fields</h3>
              <div className="columns">
                {["phone", "email", "portrait"].map((k) => (
                  <label key={k}>
                    {k[0].toUpperCase() + k.slice(1)}
                    <select
                      name={k + "Mode"}
                      defaultValue={data[k + "Mode"] || "inherit"}
                    >
                      <option value="inherit">
                        Role default ·{" "}
                        {k === "phone" ||
                        (k === "portrait" && section === "jais")
                          ? "Hidden"
                          : "Visible"}
                      </option>
                      <option value="hide">Hide</option>
                      <option value="show">Show with approval</option>
                    </select>
                  </label>
                ))}
              </div>
            </>
          )}
          {section === "posts" && (
            <>
              <div className="columns">
                {input("Company", "company", true)}
                {input("Programme", "programme", true)}
                {input("Graduating class", "cohort")}
                {input("Opportunity type", "category")}
              </div>
              {input("Caption", "caption")}
            </>
          )}
          {section === "documents" && (
            <>
              {input("Document title", "title", true)}
              {input("Official RGIPT source URL", "source", true, "url")}
              <div className="columns">
                {input("Campus", "campus", true)}
                {input("Academic year", "year", true)}
              </div>
              <fieldset>
                <legend>Where this document appears</legend>
                {["quick-links", "students"].map((k) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      name="uses"
                      value={k}
                      defaultChecked={data.uses?.includes(k) ?? true}
                    />
                    {k === "students" ? "Student resources" : "Quick links"}
                  </label>
                ))}
              </fieldset>
            </>
          )}
          {uploadTypes.includes(section) && (
            <>
              <label>
                {profile ? "Portrait (optional)" : "Approved file"}
                <select
                  name="asset"
                  required={!profile}
                  value={asset}
                  onChange={(e) => choose(e.target.value)}
                >
                  <option value="">Choose a version</option>
                  {list.map((a) => (
                    <option key={a.id} value={a.id}>
                      {date(a.created)} · {a.id.slice(0, 8)} ·{" "}
                      {a.checked_at ? "Checked" : "Awaiting clearance"}
                    </option>
                  ))}
                </select>
              </label>
              {!list.length && (
                <small>
                  Use Files to upload a version for {sections[section]} with the
                  same record ID.
                </small>
              )}
              {asset && (
                <a href={preview(asset)} rel="noreferrer" target="_blank">
                  Preview selected version ↗
                </a>
              )}
              {section !== "documents" &&
                asset &&
                input("Alternative text", "alt", true)}
            </>
          )}
        </>
      )}
    </>
  );
}
function Clearance({
  run,
  path,
  version,
}: {
  run: Run;
  path: string;
  version?: number;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        run(
          () =>
            api(path, {
              version,
              reference: f.get("reference"),
              until: f.get("until")
                ? new Date(f.get("until") + "T18:30:00Z").toISOString()
                : undefined,
            }),
          "Permission recorded for this version.",
        );
      }}
    >
      <div className="columns">
        <label>
          Private permission reference
          <input
            required
            name="reference"
            placeholder="Institute record ID"
            maxLength={200}
          />
        </label>
        <label>
          Last permitted day (IST)
          <input type="date" name="until" />
        </label>
      </div>
      <label>
        <input required type="checkbox" /> I checked the permission for this
        record and its intended use.
      </label>
      <button>Record clearance</button>
    </form>
  );
}
export function FileLibrary({ actor, run }: { actor: Actor; run: Run }) {
  const { assets } = useContext(LibraryContext);
  const options = uploadTypes.filter(
    (k) => actor.role !== "student" || actor.sections.includes(k),
  );
  const [type, select] = useState(options[0]),
    [query, search] = useState("");
  return (
    <>
      {type && (
        <article>
          <h2>Upload a version</h2>
          <p>
            Use the same record ID in the draft. Files stay private until
            reviewed and published.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const form = e.currentTarget;
              run(async () => {
                await api("assets/" + type + "/" + f.get("key"), f.get("file"));
                form.reset();
              }, "Uploaded. Staff can now verify this version.");
            }}
          >
            <div className="columns">
              <label>
                Intended use
                <select value={type} onChange={(e) => select(e.target.value)}>
                  {options.map((k) => (
                    <option value={k} key={k}>
                      {sections[k]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Record ID
                <input
                  name="key"
                  required
                  pattern="[a-z0-9][a-z0-9_\-]*"
                  maxLength={80}
                />
              </label>
            </div>
            <label>
              {type === "documents" ? "Select PDF" : "Select JPEG, PNG or WebP"}{" "}
              · up to 40 MB
              <input
                key={type}
                type="file"
                name="file"
                accept={
                  type === "documents"
                    ? "application/pdf"
                    : "image/jpeg,image/webp,image/png"
                }
                required
              />
            </label>
            <button>Upload privately</button>
          </form>
        </article>
      )}
      <label>
        Find versions
        <input
          type="search"
          value={query}
          onChange={(e) => search(e.target.value)}
          placeholder="Search record IDs or sections"
        />
      </label>
      {assets
        .filter((a) =>
          (a.key + " " + sections[a.section])
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .map((a) => (
          <article key={a.id} className="asset">
            <div className="row">
              <div>
                <small>
                  {sections[a.section]} · {date(a.created)}
                </small>
                <h3>{a.key}</h3>
                <small>
                  {a.id.slice(0, 8)} · {Math.ceil(a.bytes / 1024)} KB ·{" "}
                  {Number(a.live_uses) ? "Released" : "Private"}
                </small>
              </div>
              {a.mime.startsWith("image/") && (
                <img
                  loading="lazy"
                  width="108"
                  alt=""
                  src={preview(a.id) + "?thumb=1"}
                />
              )}
            </div>
            <a href={preview(a.id)} target="_blank" rel="noreferrer">
              Open private preview ↗
            </a>
            {a.checked_at ? (
              <p>
                Checked {date(a.checked_at)} · {a.reference}
                {a.valid_until && " · Ends " + date(a.valid_until)}
              </p>
            ) : actor.role === "student" ? (
              <p>Awaiting clearance</p>
            ) : (
              <Clearance run={run} path={"assets/" + a.id + "/clear"} />
            )}
          </article>
        ))}
    </>
  );
}
export function Impact({
  item,
  actor,
  run,
}: {
  item: Draft;
  actor: Actor;
  run: Run;
}) {
  const { people, assets } = useContext(LibraryContext);
  const d = item.data,
    profile = people.find(
      (p) => p.key === (item.section === "people" ? item.key : d.person),
    );
  const image = assets.find((a) => a.id === d.asset),
    appointment = assignments.includes(item.section);
  const draft = ["draft", "returned"].includes(item.state);
  const staff = actor.role !== "student";
  return (
    <>
      {profile && <p>Current uses · {profile.uses.join(", ") || "None"}</p>}
      {Array.isArray(d.uses) && (
        <p>Updates together · {d.uses.join(" and ")}</p>
      )}
      {image && (
        <div className="row">
          <a href={preview(image.id)} rel="noreferrer" target="_blank">
            View reviewed file ↗
          </a>
          {image.mime.startsWith("image/") && (
            <img
              width="124"
              alt={d.alt || ""}
              loading="lazy"
              src={preview(image.id) + "?thumb=1"}
            />
          )}
          <small>
            {image.checked_at
              ? "Checked " + date(image.checked_at)
              : "Permission pending"}
          </small>
        </div>
      )}
      {appointment && !d.retire && (
        <>
          <div className="note">
            <small>Proposed card · Subject to live withdrawals</small>
            <h3>{profile?.name || d.person}</h3>
            <div>
              {[d.role, d.campus, d.department, d.branch]
                .filter(Boolean)
                .join(" · ")}
            </div>
            {d.emailMode !== "hide" && <div>{profile?.email}</div>}
            {d.phoneMode === "show" && <div>{profile?.phone}</div>}
            {d.mailbox}
          </div>
          {item.checked_at ? (
            <p>
              Fields checked {date(item.checked_at)} · {item.clearance}
            </p>
          ) : staff && (draft || item.state === "review") ? (
            <Clearance
              run={run}
              path={"changes/" + item.id + "/clearance"}
              version={item.version}
            />
          ) : (
            <p>Appointment clearance pending.</p>
          )}
        </>
      )}
      {draft && staff && item.author !== actor.username && (
        <button
          className="plain"
          onClick={() =>
            run(
              () =>
                api("changes/" + item.id + "/reassign", {
                  username: actor.username,
                  version: item.version,
                }),
              "Draft reassigned to you.",
            )
          }
        >
          Assign draft to me
        </button>
      )}
    </>
  );
}
type Restriction = {
  id: string;
  group: string;
  key: string;
  field?: string;
  reason: string;
  at: string;
  actor: string;
};
export function Restrictions({
  actor,
  run,
  revision,
}: {
  actor: Actor;
  run: Run;
  revision: number;
}) {
  const [active, set] = useState<Restriction[]>([]);
  const [failed, error] = useState(false);
  useEffect(() => {
    const load = () =>
      api("withdrawals")
        .then((rows) => {
          set(rows);
          error(false);
        })
        .catch(() => error(true));
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [revision]);
  return (
    <>
      <article>
        <h2>Emergency access</h2>
        <p>
          Use the independent control to remove an item or field, even when the
          CMS is offline.
        </p>
        <a
          href={
            import.meta.env.VITE_EMERGENCY_ORIGIN || "http://127.0.0.1:3300"
          }
          target="_blank"
          rel="noreferrer"
        >
          Open withdrawal control ↗
        </a>
      </article>
      {failed && <p role="alert">Could not check active restrictions.</p>}
      {active.map((r) => (
        <article key={r.id}>
          <h3>{[r.group, r.key, r.field].filter(Boolean).join(" · ")}</h3>
          <small>
            {r.actor} · {date(r.at)}
          </small>
          <p>{r.reason}</p>
          {actor.role === "leadership" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                run(
                  () =>
                    api("restorations", {
                      event: r.id,
                      reason: f.get("reason"),
                    }),
                  "Leadership restoration recorded.",
                );
              }}
            >
              <label>
                New approval reference
                <input name="reason" required maxLength={240} />
              </label>
              <label>
                <input type="checkbox" required /> I authorise restoring this
                item after reviewing its current public uses.
              </label>
              <button>Approve restoration</button>
            </form>
          )}
        </article>
      ))}
    </>
  );
}
