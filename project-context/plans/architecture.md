# RGIPT CDC CMS · Data model, APIs and editor screens

**The CMS owns drafts and decisions. The public website reads a published version.** An emergency withdrawal can restrict what visitors receive even when the editor and database are offline. A release never exposes unrelated drafts.

The [accepted product plan](./product.md) defines who can act and what visitors should see. The repository layout, PostgreSQL tables, endpoints and screens below are proposed engineering contracts.

Use the [engineering roadmap](./roadmap.md) for delivery order and the [editable content inventory](./content.md) for section fields. The examples use test IDs.

# System boundaries

Use one npm repository with two user-facing applications. Keep API and worker logic in the same TypeScript service. Run the emergency control independently so it can operate during an editor or database outage.

```mermaid
flowchart TD
  E[Private React editor] --> A[Express API]
  A --> D[(PostgreSQL)]
  A --> M[Private S3 uploads]
  D --> W[Publication worker]
  M --> W
  W --> S[Approved snapshot and media]
  X[Private withdrawal control] --> B[Active restrictions]
  S --> R[Next.js read-only server]
  B --> R
  R --> V[Visitors]
```

**Publication path.** Editors submit a specific version. Express checks scope, permissions and the required reviewer. A worker builds a complete public version from approved records and activates it only when every referenced file and link passes validation.

**Withdrawal path.** Authorised operators can add a restriction outside the CMS. The public server applies restrictions before sending HTML, browser data or files. It has no access to the editing database, review evidence, draft uploads or publication commands.

## Repository and dependencies

| Proposed location | Purpose |
| --- | --- |
| `apps/web` | Existing Next.js frontend. Read the active snapshot on the server, apply restrictions and deliver approved media. Preserve existing anchors and design. |
| `apps/cms` | Private React and TypeScript editor. Serve it with the API on a separate origin from the public site. |
| `apps/api` | Express routes, permissions, validation, review service and SQL migrations. A second entry point runs the publication worker. |
| `apps/emergency` | Small private withdrawal screen and service with independent authentication and storage access. It has no publishing or restoration command. |
| `packages/contracts` | Versioned public types, input validation and migration fixtures. Export public schemas separately so browser imports cannot include private data. |
| `packages/templates` | Shared presentation and preview components with explicit input fields. Reuse the existing site styles and controls. |
| `tests` and `docs` | Cross-application scenarios, migration comparisons, administrator procedures and recovery exercises. |

Extend the [existing npm workspaces](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/package.json#L1-L16) to include shared packages. Reuse the current React, TypeScript and Node tooling. Suggested additions are a React build tool, Express, a PostgreSQL driver and migration tool, a runtime schema validator, an S3 client, an image processor and a maintained sign-in library. Keep browser automation in development dependencies.

**Keep the first deployment small.** Use a PostgreSQL jobs table and a worker from the API workspace. Add a separate queue, cache or CDN only when measurements justify the operating cost. Keep storage, identity and hosting configuration outside the code.

**Test environment.** Use local PostgreSQL, an isolated S3-compatible test store and synthetic records by default. Keep production accounts and storage out of local runs. Test conditional writes, permission boundaries, cache settings and PDF downloads against the intended S3 service before launch.

# PostgreSQL model

Use stable IDs across terms and releases. Distinguish an account that edits the website from a person listed on it. A listed Vice-Chairperson does not automatically receive access to the CMS.

**Relationships.** One person can have several appointments, one document can serve multiple sections and one change can include several revisions. Use explicit joins for each relationship. For example, removing the Jais assignment must leave the person’s separate CDC appointment and approved contact channels intact.

## Identity, people and sections

| Tables | Keys and rules |
| --- | --- |
| `users`, `role_grants`, `section_grants` | Unique sign-in identity. Each grant records user, role or section, start, end and revocation. Check the current grant on every action. |
| `people`, `appointments`, `contact_methods` | One person can hold several appointments. Each appointment has a role, campus, term and optional department and branch. Keep shared mailboxes on roles or offices. |
| `campuses`, `departments`, `branches`, `terms` | Each branch references a department. Names can match. An assignment must select a valid pair. Keep historical labels with the published version. |
| `visibility_rules`, `field_overrides` | Key by role, placement on the page and field. A person-specific override can inherit, hide or request publication. A withdrawal takes precedence. |
| `sections`, `entries`, `entry_uses` | A section has a stable anchor and template. Each use references an entry and the section where it appears. Store display order, headings and local visibility in the reviewed version. |
| `revisions`, `revision_refs` | Immutable version per entity. Store author, parent, schema version and validated content. References pin exact dependent revisions, including linked files, labels and profile fields. |

**Keep edited values versioned.** Stable records supply identity. Store mutable values in immutable revision rows or typed child tables keyed by revision. Use validated JSON for template-specific copy. Keep counts, appointments and grants in typed columns with constraints. Never join a published item to the latest draft.

## Files and placement results

| Tables | Keys and rules |
| --- | --- |
| `assets`, `asset_versions`, `variants` | A logical file has versions. Each version has a unique storage key, type, size, checksum and validation state. Associate original, display copy and thumbnail with one version. |
| `permissions`, `asset_uses` | Bind permission to a specific use, version, scope and expiry. Keep the private verification reference and reviewer outside the public schema. |
| `documents`, `announcements` | A document version pins its official source, approved PDF, year, scope and page references. An announcement has its own ID, company, class, programme, caption and poster. |
| `reports`, `report_rows` | Identify a report by scope, season and edition. Pin the source and reporting date. Each field row belongs to exactly one report revision. Keep the published rate and counts separately. |
| `notices` | Each revision records its public text, destination, deadline and expiry. Keep these separate from the actual release time. |

**Reporting rules.** Validate nonnegative counts and reconcile totals. Where defined, the placed count cannot exceed the population. Treat missing values differently from zero. Generate rates only for a defined, positive denominator and keep employer counts separate. Preserve the [existing compensation and reconciliation tests](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/tests/content.test.mjs#L12-L73).

## Reviews, releases and history

| Tables | Keys and rules |
| --- | --- |
| `changes`, `change_items`, `reviews` | A change groups exact revisions and their dependencies. Record the base release, classification, reviewer, role at decision, reason and time. Decisions attach to the reviewed version. |
| `release_jobs` | Change ID, mode, authorised earliest time, due time, schedule revision, state, lease expiry and unique operation key. Permit one current schedule per approved version. |
| `releases`, `release_items` | Store parent release, content schema version, immutable manifest key, pinned revisions, activation and verification timestamps. The active pointer determines what is live. |
| `withdrawal_events`, `audit_events` | Mirror emergency actions once per external event ID. Log actor, action, target ID, times and outcome. Keep the active restriction independent of audit retention. |
| `site_settings` | Store the audit period, initially three years. Audit changes to this setting. Show the cutoff and affected record count before a reduction. |

**Constraints and indexes.** Give each revision a unique `(entity_id, version)` and reference it by foreign key. Enforce unique `(report_revision_id, field_id)` and `(asset_version_id, variant)` pairs. Index current grants by user and section, due jobs by state and time, references by target, and audit entries by entity and time. Give migrations a separate database role. Test every change against both an empty database and the last released schema.

**Retention across copies.** On retirement, keep only essential service history. Remove unneeded private contacts and portraits from drafts, revision payloads, prior snapshots and S3 variants. Keep allowed uses separate. Keep revision IDs and decision metadata after removing retired values. Expire backup copies under the CDC’s backup policy and reapply current deletions and restrictions before a restored system serves traffic.

# What editors see

Design the private editor for quick routine changes on a laptop and for review on a phone. Use the CDC emblem, accessible typography and clear status text. A persistent preview label distinguishes private drafts from live content. Keep the primary action visible without covering the form or review notes.

| Screen | Main task and feedback |
| --- | --- |
| My work | Show assigned drafts, requested changes, upcoming deadlines, failed releases and the last verified publication. Use the person’s current role to choose available actions. |
| Page editor | List sections in public order. Add an approved template, move it with buttons or keyboard, edit fields, and preview navigation changes. Show why a link or section will disappear. |
| People and terms | Search by person, department, branch or appointment. Display the role default beside each override. Preview the exact Team, Jais and Contact cards before saving. |
| Reports and highlights | Enter source figures once and compare the chart, table and source percentage. Show poster thumbnails with programme and date so duplicate company names are distinguishable. |
| Files and documents | Upload, validate, preview and inspect every use of a file. Show draft versus released versions, permission status and the affected links before replacement. |
| Review inbox | Compare current and proposed values plus mobile and desktop previews. Show related sections, classification and earliest release. Approve, return for changes or reject with a reason. |
| Publishing calendar | Display India time, release mode, holds, actual publication time and verification outcome. Allow a postponement. Explain when moving earlier requires leadership approval. |
| Access and history | Manage accounts and term assignments. Inspect actions by item, date and actor. Hide sensitive values in the audit view and exports. |
| Independent emergency screen | Select the exact item or field, inspect affected links and enter a reason. Show accepted time and signed-out checks, with a distinct warning if verification fails. |

**Preview and accessibility.** Use the same template components as the website with scoped draft data. Preview requires a private session. Test visible focus, keyboard ordering, labelled errors, both themes, empty states and long names at phone, tablet and desktop widths.

# API contracts

Use a versioned private `/api/v1` on the CMS origin. The API authenticates the user, checks assignments, computes the change category and validates the requested action. The browser never chooses its own approval level. See [OWASP guidance on authorisation](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html).

| Private method and path | Contract |
| --- | --- |
| `GET /me` · `GET /work` | Return current grants, permitted actions, assigned items and pending reviews. Exclude unrelated private data. |
| `GET /sections/{id}` · `POST /changes` | Read eligible entries. Create a draft against a base release, with specific targets and expected revision IDs. |
| `PATCH /changes/{id}` · `POST /changes/{id}/preview` | Require the current version for saves. Return the new revision or a conflict. Preview the affected sections and link changes privately. |
| `POST /assets/uploads` · `POST /assets/{id}/complete` | Authorise a specific temporary upload. Verify the actual object and record its immutable reviewed version and variants. |
| `POST /changes/{id}/submit` · `POST /changes/{id}/reviews` | Recompute affected uses and required approver. Record a decision on the exact version, with the earliest permitted time if approved. |
| `POST /releases` · `PATCH /releases/{id}/schedule` | Accept approved revision IDs, release mode and time. Record a unique operation key. Recheck the latest schedule and authority before activation. |
| `GET /releases/{id}` · `POST /releases/{id}/rollback` | Return scheduled, active and verified states separately. Rollback proposes a fresh release with current restrictions. |
| `POST /withdrawals` · `POST /restorations` | Record a withdrawal immediately. Restoration is a separate, reviewed decision requiring leadership. No ordinary publication can remove a restriction. |
| `PUT /users/{id}/grants` · `GET /audit` | Administrators maintain grants. Authorised reviewers see filtered history. A developer account alone confers no editorial rights. |

**Separate origins.** The independent emergency service accepts only authenticated withdrawal and status requests. The public site serves the page, a release identifier and approved media through read-only routes. It exposes no CMS session endpoints, private previews or raw historical manifests.

**Concurrency and errors.** Require an expected version for edits and an idempotency key for decisions and releases. Return `401` for a missing session, `403` for a forbidden action, `409` for stale edits and `422` for invalid fields. Return `202` plus an operation ID for asynchronous work. Acknowledgement alone never marks a release verified.

## Example of an emergency action

The private emergency screen submits `POST /withdrawals` on its independent origin. The service derives the actor from the signed-in session. The response identifies the operation so the screen can follow verification without a CMS connection.

```json
{
  "targetType": "announcement",
  "targetId": "exxonmobil-engineering",
  "scope": "all-public-uses",
  "reasonCode": "permission-withdrawn"
}
```

A repeat request with the same key returns the original operation. Refuse arbitrary object paths and targets outside the authorised index. For a shared file, show its affected uses before submission. A withdrawal of one announcement must leave independent announcements for the same employer intact.

## Approval example

| Action | Expected behaviour |
| --- | --- |
| Student drafts a routine workshop notice | Only the assigned section can be changed. CDC staff can approve the notice. |
| The draft also changes the shared recruiter inbox | Show both affected recruitment links. Require the Chairman or a Vice-Chairperson. Apply this fallback to every material change outside a named category. |
| The reviewer clears revision 7 for Monday at 10 am IST | Staff can distinguish approval from publication. An administrator may postpone to Tuesday. Publishing on Sunday needs fresh leadership approval. |
| The editor saves revision 8 | Keep the changes private. Invalidate the pending approval and schedule for the edited change. Show the reviewer the differences. |
| A separate approved notice goes live | Apply it to the latest active version. Leave revision 8 and its files private. |

**Access controls.** Prefer an institute-controlled identity provider if available. Otherwise use a maintained authentication library with individual accounts and documented recovery. Require stronger verification for privileged actions, protect cookie sessions against cross-site requests, and revoke access when assignments expire. Verify the emergency route can authenticate authorised operators without the editor database. See [OWASP authentication guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) and [session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html).

# Publishing and recovery

## What a snapshot contains

Each release has a schema version, release ID, publication time, ordered sections, approved fields and stable media references. Keep storage keys, editor IDs, hidden fields, future items, permission references and private comments out of the public response. Use stable entity IDs and an internal dependency index so the publisher can find every use of a field or file.

**Example.** A public poster entry contains its ID, company, programme, class, category, caption, alternative text and approved display and thumbnail URLs. A directory card can omit phone and portrait entirely. The server rebuilds visible counts and navigation after applying restrictions.

## What happens at release time

1. **Claim work once.** Record immediate and scheduled jobs with the approval in a database transaction. A manual hold creates no runnable job until an authorised release action. Run a worker even when nobody visits. Use a short lease on a due job, renew it while working and reclaim it after a crash. [PostgreSQL row locking](https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE) can separate competing workers.

2. **Recheck the decision.** Confirm the schedule version, earliest time, expiry, pinned dependencies, permitted source data and withdrawals. Store absolute times and show them in `Asia/Kolkata`. A superseded job must stop. Return a changed dependency for review.

3. **Prepare a complete version.** Apply only the approved change to the current release. Validate all public fields and links. Stage files first and keep them private. A failed preparation leaves the last verified release active.

4. **Switch once.** Serialize activation against schedule edits for the change. Confirm the base release is still current, then conditionally replace one active pointer. On conflict, recompute against the newer release. If the worker stops after the switch, compare the active release ID with the job before retrying. [S3 conditional writes](https://docs.aws.amazon.com/AmazonS3/latest/userguide/conditional-writes.html) support checking the previous object version by its ETag.

5. **Check the visitor experience.** Probe the normal page and changed file URLs through the public host. Record the scheduled or accepted time, activation time, first verified response and duration. Alert on a missed deadline even if a later retry succeeds.

## Public and private files

**Upload.** Accept only the permitted file types and size limits. Use short-lived, object-specific upload permission to a private staging key. Verify actual content, scan files and create reviewed derivatives under fresh keys before approval. Check the stored version and checksum so another upload cannot silently alter it. See [S3 temporary links](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) and [OWASP upload controls](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html).

**Serve.** Keep drafts and original evidence outside public delivery. A stable CDC route such as `/media/{assetId}/{version}/{variant}` verifies that the requested version belongs to the effective release. Stream the approved file from private S3. Support range requests for PDFs and apply identical checks to original, thumbnail, range and legacy requests.

**Avoid stale copies.** Start with request-time checks and no reusable public cache for withdrawable output. Keep static design assets separately cacheable. Check [Next.js cache behaviour](https://nextjs.org/docs/app/guides/self-hosting) across application and proxy layers. Remove imported personal data from client bundles. Have foreground tabs check a small release and restriction version every 15 seconds and again when the tab regains focus. If it changes, refresh the visible data and close a withdrawn poster’s enlarged view.

## Outage and rollback rules

**Independent restriction record.** Maintain a small durable list keyed by stable item, field or asset ID outside PostgreSQL. The emergency service can add restrictions. For an urgent item removal, deny every file version linked to that item until an explicitly approved restoration. For a single contact field, block that field in every public use and preserve the other approved fields. Store the actor and reason in a separate private event log. Read the latest valid restrictions before rendering a release or serving a file. Never expose the unfiltered snapshot or serve an old file through a public bucket URL.

**Race with publication.** A publisher can advance the release pointer but cannot erase restrictions. A withdrawal accepted during activation still wins. An authorised restoration applies only to the reviewed scope and current withdrawal event. A later withdrawal overrides it. Reconcile external events before resuming queued jobs.

**Failure limits.** If the restriction state cannot be verified, withhold affected data and files. If no safe version can be determined, return a temporary error for the unsafe response and notify the CDC. This exceptional failure differs from an ordinary CMS outage, during which the rest of the public site must remain available.

**Return to service.** For routine release errors, keep the previous safe version. Build a fresh rollback from approved history with all current restrictions. Recheck scheduled and held work. Publish valid late items once, hold time-sensitive ones for confirmation and skip expired or withdrawn work.

## Proposed 60-second test budget

| Elapsed time | Proposed checkpoint |
| --- | --- |
| 0 seconds | Start at acceptance for manual, immediate or withdrawal actions. For a scheduled item use the due time, even during an outage. |
| By 10 seconds | Claim due work. Emergency actions record their restriction immediately and bypass the worker. |
| By 30 seconds | Activate the validated release or confirm the restriction across all delivery paths. Prepare derivatives before the due time. |
| By 50 seconds | Check signed-out HTML, browser data, direct downloads, thumbnails and an already open foreground tab. Verify unaffected items as well. |
| At 60 seconds | Mark an unverified action late and notify administrators. Preserve the original time through recovery. |

Measure the full interval on the candidate host with populated caches, concurrent updates and an unavailable editor. The sub-budgets are engineering targets. The agreed 60 seconds applies to delivery the CDC controls. A visitor’s saved copy, an offline device and an external site cannot be recalled.
