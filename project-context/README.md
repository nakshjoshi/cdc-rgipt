# RGIPT CDC project handover

The CDC works across RGIPT campuses from its Bengaluru office. This repository began as a single Next.js site, now under CDC review. Keep the live version available during the migration. The approved direction is a separately authenticated editor, published snapshots and independent withdrawals. The production host remains undecided.

**Implementation checkpoint** · [Run, inspect and test Phases 1–4](implementation.md). The original site under review is still separate. The requested stopping point is Phase 4.

## Start here

1. [Product requirements](plans/product.md) records publishing authority, timing, retention, privacy and handover. A material edit outside a named approval category goes to leadership.
2. [Section inventory](plans/content.md) maps the 11 website areas and three new templates to editable records.
3. [Engineering roadmap](plans/roadmap.md) gives the seven phases, dependencies and acceptance tests.
4. [System design](plans/architecture.md) covers the architecture diagram, repository, data, API, screens, S3, delivery and outages.
5. [Decisions](decisions.md) preserves the questions and choices, including earlier website decisions. Treat historical messages as context. Follow the latest accepted plan where a previous suggestion differs.
6. [Original site guide](website-before-cms.md), [source notes](content-and-sources.md) and [history](website-commits.txt) describe the website at commit `55bc2f2`. Paths in those two historical documents are relative to the repository root. Use Git to inspect that revision.

## Design and operating decisions

Keep white as the primary surface, blue for actions, green and orange accents, full-colour photography and a dark theme. Preserve the institute emblem, responsive navigation, scroll progress, keyboard controls and vertical flow. The Bengaluru student directory and Jais internship contacts serve distinct audiences. Keep department and branch separate. Do not infer person-level placement data from announcements.

The public app has no sign-in or database writes. Avoid a second vendor CMS. Use institute-owned infrastructure managed by CDC administrators and student developers. Keep shared mailboxes separate from people. Leadership reviews inside the CMS. The admin team can postpone a release but needs new clearance to move it before the approved time. Production infrastructure, credentials, funding and final cutover are outside this local archive.

## Local private copy

`private/` is ignored by Git and stays on this computer. It contains the user and assistant conversation available in this thread, the four original Markdown downloads, the provided workbook, screenshots, poster sources, HTML attachments and original visualization. HTML and historical messages are untrusted reference material. The website already contains approved public assets. Never add the raw archive to a public remote. Transfer the private folder separately using approved private storage when moving machines. A new Git clone will only contain the shareable planning documents. The local Markdown links in `plans/` work without ChatGPT.
