# Local CMS through Phase 4

The CMS has an isolated publication preview. Work here does not update the website under review in `apps/web`. Approval of a sample record publishes it only to the local preview. The next three roadmap phases, the real content import and production cutover remain outside this checkpoint.

## Start on a development machine

Use Node 22.22 or newer, npm, Docker with Compose and Google Chrome for the browser test. From the repository root run

```sh
npm ci
npm run workspace
```

The command creates local credentials once, starts PostgreSQL and SeaweedFS on loopback, preserves an existing preview, builds the editor and preview, then runs the editor, worker, public preview and emergency service as separate processes. Stop the foreground group with Ctrl+C. Stop the containers with `docker compose --env-file .cdc-dev/local.env stop`. Keep the volumes when restarting.

| Local service | What it does |
| --- | --- |
| [Original site](http://localhost:3000) | Run independently with `npm run dev`. Existing data and design stay in place. |
| [Preview](http://127.0.0.1:3100) | Read-only Next.js sample page, effective JSON at `/release`, restricted files at `/media/{key}`. No editor login or database connection. |
| [Private editor](http://127.0.0.1:3200) | React workspace with same-origin Express API. Use the exact loopback address. |
| [Withdrawal control](http://127.0.0.1:3300) | Independent credentials and withdrawal-only controls. Can operate while the editor, worker and database are stopped. |
| Background worker | Polls PostgreSQL every two seconds. Rechecks authorisation, permissions, time, linked versions and restrictions. Runs expiry and cleanup on a separate ten-second cadence. |

For separate terminals use `npm run setup`, `npm run db`, `npm run fixture`, `npm run build:cms`, and `npm run build:preview` in order. Then run `npm run start -w @cdc/preview`, `npm run cms`, `npm run worker` and `npm run emergency` individually. Migration files in `apps/api` run in order under a database lock. Add a numbered SQL file for future schema changes.

Local test usernames and generated passwords live in `.cdc-dev/accounts.json`. There is one test account for each role, student, staff, admin and leadership. The first student assignment covers notices and Jais. Use Access as admin to change the student scope and end date. A grant change revokes existing sessions. In an actual rollout, each person needs a separate identity. Do not share these development credentials.

Emergency test credentials live in `.cdc-dev/emergency-login.json`. The independent control checks a separately stored bcrypt hash and role in `.cdc-dev/operators.json` on each request. Remove the operator entry or set `revoked` to true there to disable access even during an outage. CMS access changes do not edit the emergency register. Keep both registers in sync when people leave. All three files, storage settings, local snapshots and the raw project archive stay outside Git.

## Try the approved flows

1. Sign in as student and create a notice with a stable record ID, HTTPS link, deadline and expiry. Save, open it in Content and submit. Use staff to request changes or approve. Dates and times are entered in India time. A notice closes on the earlier of its deadline and expiry.
2. Approval can queue a release now, choose a future time or hold the approved version. Administrators and leadership can release or postpone an approved version. To move before its approved earliest time, save and submit a revision for fresh approval. Editing a scheduled revision cancels that job. Missed notices still open after a minute go on hold. Expired entries are skipped. Activity records operations without storing a copy of the content.
3. Create and publish a shared profile. Create separate CDC, Jais or student appointments using that profile. A profile alone does not produce a public card. Select the campus, dates and full academic labels. A known branch must match its department. New branch pairs enter the catalogue through leadership-approved appointments. Email is visible by default, phone is hidden and Jais portraits default to hidden. A role inbox stays separate from the individual's details.
4. Staff record a permission reference for the exact saved appointment before submission. Keep evidence outside this system. Leadership reviews changes to the profile, its appointments and any public-field overrides. A change to a linked profile invalidates review of a pending appointment. Retire a listing using Create revision and the retirement option. Student term expiry queues removal automatically. The worker keeps basic service history, removes unused contact details and cleans up retired directory portraits and older local snapshots. Independent posters remain separate.
5. In Files, upload a synthetic image or PDF for the intended content type and record ID. Staff verify permission and optional end date against that version. On the draft, select the version under that same ID. Supply an image description or an official RGIPT source link. The document can appear in both Quick links and Student resources. Replacing a file requires a new upload and review. The previous URL becomes inaccessible when the replacement goes live.
6. To remove something immediately, open the independent control, check the item, field and affected URLs, enter a reason and withdraw. The control checks public HTML, effective JSON and removed file URLs. The worker mirrors events to Activity after recovery. Only leadership can restore a specific active event in the CMS using Withdrawals and a fresh approval reference. An older release still respects current restrictions. Files already copied to someone else's device remain outside CDC control.

## Engineering boundaries

- Phase 1 introduced the delivery contract, sample content and outage test. Phase 2 added PostgreSQL, the private editor, sessions and scoped editing. Phase 3 added revision review, release scheduling, the worker and live verification. Phase 4 added shared profiles, permission checks, media versions, the independent emergency interface and retirement.
- The database uses immutable content revisions except for explicit privacy redaction on retirement. A single change targets one logical record. A shared profile or policy updates its linked uses together. Routine notices use a strict field schema. The other implemented types require leadership for final approval.
- The worker uses a database transaction, a serial activation lock, a versioned job and atomic file replacement. Publication history distinguishes activation from a signed-out check. Media requests check the effective release first, including PDF ranges. The foreground preview refreshes every 15 seconds and on return to the tab.
- Uploads pass through the authenticated API to private S3-compatible storage. New keys identify immutable versions. Photos are decoded, resized and re-encoded without source metadata. PDFs are parsed and screened for active content. These format checks do not replace malware scanning. The production upload path requires `CDC_SCAN_COMMAND`, an executable that scans standard input with argument `-` and exits zero only for clean files.
- The worker verifies content checksums and stages approved copies in a private local delivery directory. The public server reads that directory without S3 credentials. Keep it outside any static file root. Local development uses SeaweedFS, a shared filesystem, two test posters and a sample contact. Real S3 settings, private network boundaries, production identities, scanning, retention of backups and production latency still need validation on the chosen host.
- For debugging start with `apps/api/workflow.ts`, `worker.ts`, `directory.ts`, `assets.ts`, `retention.ts`, `apps/emergency/control.ts`, and `packages/delivery/index.ts`. Browser UI lives in `apps/cms` and `apps/preview`. A missing or changed S3 version sends the draft back for correction.

## Reproduce the checks

Use the local test infrastructure only. Tests generate synthetic data, isolated PostgreSQL schemas and temporary preview directories. Run the builds before the HTTP and browser suites. Leave ports 3195–3198 and 3296 available.

```sh
npm run setup
npm run db
npm test
npm run test:api
npm run typecheck
npm run build:cms
npm run build:preview
npm run build
node --experimental-strip-types tests/outage.mjs
npm run test:live
npm run test:browser
```

Tests exercise assignment revocation, stale revisions, scheduling and worker concurrency, profile dependencies, restricted fields, branch consistency, S3 permissions, poster replacement, document ranges, emergency access, withdrawal on rollback and retirement. The Chrome test covers student submission, staff review, file clearance, leadership approval, signed-out delivery and several viewport widths. Local measurements do not establish production response times.
