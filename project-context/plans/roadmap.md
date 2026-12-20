# RGIPT CDC CMS · Engineering roadmap

**Prove the 60-second withdrawal target before building the full editor.** Use two test posters from the same employer. With the CMS and its database offline, remove one poster, stop its direct downloads and leave the other poster available. This test tells the CDC whether the proposed hosting and publishing design can work.

The [accepted product plan](./product.md) sets the requirements. The milestones and technical choices below are proposals for the CDC administrators and student developers who will deliver and maintain the system.

See the [technical specification](./architecture.md) for the data model and interfaces and the [section inventory](./content.md) for every editable field and the test cases CDC reviewers can run.

# Delivery sequence

Keep the current website available during development. Use an isolated preview, test data and private storage until the CDC has verified the imported content. Each milestone ends with an observable result.

| Milestone | Depends on | Evidence to proceed |
| --- | --- | --- |
| 1. Delivery and withdrawal | Existing site | One poster disappears within 60 seconds during an outage. |
| 2. Private workspace | 1, for the shared data format | Assigned editors can draft only in their sections. |
| 3. First publication | 1 and 2 | A notice passes review and reaches the website without a rebuild. |
| 4. People and media | 2 and 3 | A role change, a private phone and a poster replacement pass review. |
| 5. All sections and reports | 3 and 4 | Every existing content area and all three templates work in preview. |
| 6. Migration and resilience | 1 through 5 | The preview matches the approved inventory and survives recovery tests. |
| 7. Launch and handover | 6 and a chosen host | CDC administrators and incoming maintainers can operate and restore the service. |

## 1. Test delivery and withdrawal first

**Start with two test posters and one contact.** Capture the current page sections and navigation as a reference. Give each poster an ID, a thumbnail and an original. Include a hidden phone field on the test profile. Use invented data for local work.

**Build the smallest working path.** Create an isolated Next.js preview that reads a versioned snapshot and a separate list of withdrawals. Give the private test control permission to withdraw only. Serve media through the same access checks. Keep the production page unchanged.

**Measure the whole path.** Open both posters and direct links to fill the caches. Disable the editor and its database. Withdraw one poster, then check the public HTML, browser data, original and thumbnail as a signed-out visitor. Check that the second poster still works. Repeat with just the phone field and the final remaining poster.

**Pass when** the selected item disappears in 60 seconds or less without a rebuild. Record the slowest response from acceptance of the action. Repeat on the chosen host before launch. A local result cannot establish production performance.

## 2. Establish the private workspace

**Build** the separate React editor, Express service, PostgreSQL migrations and individual sign-in. Add assignments with a section and end date. Give incoming maintainers one documented way to start the web app, CMS, worker and test services. Keep environment secrets outside source control.

**Check every workspace.** The current [root commands](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/package.json#L4-L11) target the web app and a single test file. Extend continuous integration to validate all workspace builds and types, apply migrations to an empty database and run tests against seeded data. Keep the public site runnable without a CMS session or database credentials.

**Pass when** a student assigned to Jais can draft a committee update. Direct requests to edit a shared CDC profile, read private permission references, publish or approve must fail. Ending the assignment must invalidate further access, including from an open session.

## 3. Publish one notice end to end

**Build** a student draft, staff comparison screen, changes request, approved version and release history. Start with a workshop notice. Include a deadline and a link. Save each revision separately. Support immediate, scheduled and manual release through the same publisher.

**Check the approval fallback.** Change a notice title, then change the main recruiter inbox in a separate draft. Staff can approve the routine notice. The material inbox change needs the Chairman or a Vice-Chairperson. A combined change takes the stricter route. A file or content edit after approval requires a new review.

**Pass when** only the approved version appears within 60 seconds. A held version stays private. A 10 am IST release runs even with no visitors. Postponing it cancels the old time. Two workers, a restart or a repeated click must produce one public change.

## 4. Connect people, documents and photos

**People.** Add reusable profiles, role and campus assignments, term dates, branch and department records, membership of shared inboxes and visibility by field. Show all affected sections before release. Staff can retire a roster and reassign drafts without retaining obsolete contact details.

**Media.** Add private S3 uploads, validated versions, previews, alternative text, thumbnails and a list of uses. Keep official document links alongside the approved copies. Verify permission for each intended use. A temporary upload or preview URL must never become a public link.

**Pass when** changing the Jais Chemical Engineering coordinator leaves the CDC Vice-Chairperson listing intact. Removing one Vice-Chairperson must never expose the remaining person’s mobile. A hidden phone must be absent from browser data, search, accessible labels and call links. Replacing the placement policy updates both references in one release.

**Repeat the outage test with real storage and roles.** Use an approved test poster. Check both old and new URLs, a revoked operator, a direct download, a queued release and a rollback. Only fresh leadership approval can restore withdrawn content.

## 5. Cover the full public page

**Make all 11 areas editable.** Include identity and navigation, welcome and gallery, quick links, recruitment, placement results, highlights, student resources, staff, Bengaluru student coordinators, Jais internships, and contact and footer. Add the message, resource list and FAQ templates. Keep typography, responsive layout, theme behaviour and keyboard controls in the website.

**Remove duplicate sources.** Replace static imports in client components with approved data. Include headings, empty messages, mail subjects and bodies, metadata, image descriptions and the [Contact background](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/contact.module.css#L8-L17). Keep Jais independently addressable when a neighbouring directory is hidden. Recalculate links, search results and the scroll highlight from visible sections.

**Validate statistics.** Use a single set of figures for the chart, table and calculated rate. Preserve the source percentage, reporting date, population definition, campus and PDF. When the report gives only employer rows, show counts without a rate. Keep the existing small-group compensation checks.

**Pass when** the 2024–25 source rate of 74%, calculated rate of 73.4% and separate Bengaluru rate of 64.2% all retain their labels. Repeat with zero visible reports or profiles, long branch names and a hidden section. Review both themes on mobile, tablet and desktop, with keyboard navigation and reduced motion.

## 6. Rehearse migration and recovery

**Import a copy first.** Reconcile the following counts against [the reviewed repository](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/README.md#L31-L47) at `55bc2f2`. Refresh the counts before cutover if the live site has changed. Use stable source IDs and a migration report. A second import of the same version should add no duplicates.

| Source | Reconciliation check |
| --- | --- |
| Four content files and component text | All 11 areas have a CMS source. Check counters, aliases, empty messages, links and metadata. |
| 5 CDC roles, 22 students, 7 Jais assignments | Preserve the two committee and five department assignments. Match shared people once. Retain 11 student portraits and the remaining placeholders. |
| 49 images in total | Include 11 posters and 11 thumbnails within that count. Verify icons, gallery, portraits and background uses. |
| 9 PDF links | Check six seasons, policy, brochure and annual report. Preserve PDF page 421 and printed page 138 for Bengaluru. |

**Verify approvals before switching.** Compare the preview with the version under review. Flag missing permissions, unapproved fields or missing files for CDC review. An import alone grants no publication rights. Keep the source workbook, credentials, original consent records and private contact lists outside the public repository.

**Rehearse failures.** Interrupt publication between file upload and activation. Restart with an overlapping edit, an expired notice and an outstanding withdrawal. Check that the last good release stays available and the worker reconciles pending work. A valid missed report should publish once. A time-sensitive notice must wait for confirmation.

**Pass when** the CDC signs off on the difference report, the browser contains no hidden test values, and rollback preserves every current restriction. Include old file paths, copied URLs and older application bundles still served by the CDC. Previously downloaded files and third-party copies remain outside the site's control.

## 7. Launch and hand over

**Choose a host on evidence.** CDC administrators and developers should compare runtime and database costs, S3 storage and downloads, backup retention, monitoring and independent emergency access. Test with the larger PDFs, normal page traffic and a simulated CMS outage. Record actual timings and expected monthly costs before committing to a provider.

**Switch under supervision.** Pause changes to the old content source, reconcile final differences, back up data and media, validate the approved release and switch traffic. Keep a validated prior snapshot that still enforces withdrawals. If checks fail, restore that safe version and investigate before trying again.

**Operate independently.** Alert CDC administrators on failed backups, delayed releases and withdrawal failures. Keep an access register and recovery instructions in institute-controlled storage. Record the actual recovery time and amount of data lost in a restore drill. Set operating targets against the selected host.

**Pass when** a new developer and CDC administrator restore an isolated copy, revoke outgoing access, publish a test notice and complete the offline withdrawal test using the written instructions. A separate reviewer verifies the public results.

# What the CDC receives

- A private editor with scoped access, a review queue and a record of what actually went live.

- A read-only website with a versioned content format, migration reconciliation and a verified way to withdraw individual items.

- A repository guide covering local setup, configuration, database migrations, checks, releases and recovery. Update the [existing architecture notes](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/CDC-PLAN.md#L75-L83) to reflect snapshot delivery without a routine rebuild.

- A CDC operations guide for user turnover, routine publishing, emergency access, backup restoration and the annual handover. Include the named primary and backup custodians once assigned.
