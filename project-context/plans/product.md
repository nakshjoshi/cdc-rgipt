# RGIPT Career Development Cell CMS

Give the CDC one place to maintain the content of the [RGIPT website under review](https://github.com/nakshjoshi/cdc-rgipt/tree/55bc2f2d05273b05989d3dc36758c47690e44fbd). The Bengaluru office can choose what visitors see across all campuses and respond to feedback from the Chairman and Vice-Chairpersons.

**The public site reads an approved snapshot.** Editors work in a separate CMS. When a release goes live, visitors should see it within 60 seconds. Administrators and leadership must also be able to withdraw an individual item within 60 seconds during a CMS outage.

# In scope

- Keep editing and sign-in in a separate CMS. The public website stays read-only and has no login.

- **Use approved section templates.** Editors can add sections from the template library, move them, edit their contents and hide individual fields. A developer adds a template when a new layout or interaction is needed.

- Let editors update content throughout the page, including the header, campus gallery, recruiter information, student resources, notices, links and footer.

- Maintain faculty, staff, student and internship coordinator records, including roles, departments, branches, photos and contact details.

- Maintain placement reports, figures, sources, posters, captions and photos.

- Let the CDC keep content for later use and choose which sections and details to publish.

- Keep the system affordable and simple enough for incoming student teams to maintain.

[Review the proposed fields and publishing checks for all 11 areas](./content.md)

[RGIPT CDC CMS · Engineering roadmap](./roadmap.md)

## Templates at launch

**Cover all 11 existing content areas and add three reusable templates.** Editors can add a message with an optional photograph, a list of resources and downloads, or frequently asked questions. A new section stays private until approved and released.

Use the existing typography, colours and responsive layouts in both themes. A new message from the Chairman or an FAQ should fit the website without a developer changing the layout.

## Navigation and linked sections

**Update links automatically and allow manual overrides.** When a section moves, disappears or returns, the CMS updates navigation, shortcuts and scroll highlighting together. Administrators can preview the changes, choose another valid destination or hide a link. Overrides follow the usual approval rules and cannot expose withdrawn content.

**Example.** The [current homepage](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L326-L345) separates placement statistics from highlights. If only highlights remain, Placements leads there. If both disappear, the menu item disappears too. The preview should warn that hiding the [whole statistics section](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/placements.tsx#L11-L60) also hides the report archive and Bengaluru figures.

**Proposed rule for restored sections.** Automatic links return to their preferred target. Keep an approved manual choice until an administrator clears it. If its target becomes unavailable, hide the link and flag it for review. Never delay an urgent withdrawal to fix a link.

## S3 storage for documents and photos

**Use S3 for CDC files.** Editors manage documents and photos in the CMS. Visitors use links to view or download published documents and see approved photos on the website. This includes profile pictures, the campus gallery and placement posters.

**Serve approved copies of RGIPT documents from S3.** Keep the official RGIPT source link for each version. This covers the six placement reports, the annual report, the placement policy and the brochure. A change to the original file on rgipt.ac.in leaves the approved CDC copy in place until the CDC approves and releases a replacement.

### Proposed file handling

**Use one record per document.** The [Bengaluru placement policy](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L41-L58) appears in Quick links and Students. Update the campus, year and approved file together in both places. When a placement report changes, review the PDF and the figures it supports together, keeping other seasons intact.

**Keep uploads private.** Let editors upload a file or select an existing one within their assigned sections. Give each replacement its own S3 key so an upload cannot change the live file. Use [temporary S3 links](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html) for authorised uploads and previews. Record the file version that reviewers saw.

**Give visitors stable links.** Each snapshot lists the approved versions and public URLs. The website serves a file only while the current release permits access to that version. Keep drafts and private originals outside the public site’s reach. Never save a temporary preview link in a public snapshot.

**Enforce the 60-second target across all file versions.** Test previously opened links to a PDF, a portrait, a thumbnail and a full poster. Include browser and hosting caches in the time budget. If the host uses CloudFront, check [cache expiration and stale responses](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/Expiration.html). For files hosted elsewhere, the CDC can remove its link. Only the source owner controls the external file.

# Student editor access

**CDC administrators assign sections to each student individually.** Students can prepare and submit drafts only in their assigned sections. They cannot approve, schedule, publish or withdraw content.

# Profiles and public visibility

**Use role defaults with individual overrides.** Each role sets the usual public fields. CDC administrators can change which details appear for a specific person in a specific section, subject to approval. A change to public visibility does not grant anyone access to edit that section.

**Withdrawals take priority.** A role change, a new default or an older approved version cannot restore a withdrawn detail. Restoring it requires fresh leadership approval.

## Proposed rules for shared records

**Keep one profile per person.** Reuse approved names, portraits and institute emails. Store roles, campuses, departments, terms and shared inboxes with each assignment. For each field, offer “Use role default”, “Hide” or “Show with approval”. Show the result for every affected section before release.

**Keep exceptions narrow.** A hidden mobile number stays hidden if a role default changes. A permission to show a number in Team applies only there. A new role requires its own review before it can expose private details.

**Limit edits to the assignment.** A student assigned to Jais internships can draft a coordinator change there. If the same person has a CDC role, the student can flag an error in the shared profile for staff without changing the CDC listing or gaining access to private fields.

**Test case.** [Dr. Karan Malik](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/campus.ts#L69-L135) serves as a CDC Vice-Chairperson and a Chemical Engineering internship coordinator at Jais. Replacing the Jais coordinator should leave his CDC role, office phone and entry in Contact intact.

**Check profiles without phone numbers.** The [current directory](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/student-directory.tsx#L149-L165) and [tests](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/tests/content.test.mjs#L86-L108) expect a number for every student. A public profile should work with an approved email alone. Check that the phone link, accessible label and number are all absent from the public output.

## End of a student coordinator’s term

**Keep only essential service history in the private archive.** Retire the public directory entry. Retain the student’s name, department, branch, role and tenure. Remove email addresses, phone numbers and directory portraits when no other approved use remains.

**Treat each use of a photo separately.** Retiring the directory portrait leaves a separately approved placement poster in place. If the person asks to withdraw the image itself, review all affected uses.

# Publishing and review

## Who approves each change

Student coordinators can submit drafts for their assigned sections. CDC staff check sources and permissions. The final reviewer depends on the content.

| Change | Final approval |
| --- | --- |
| Routine notices and announcements, typographical corrections, campus gallery | CDC staff |
| Placement statistics, reports and placement posters | Chairman or one Vice-Chairperson |
| Policies and brochures | Chairman or one Vice-Chairperson |
| Personal details, portraits and team appointments | Chairman or one Vice-Chairperson |
| Adding, removing or rearranging sections | Chairman or one Vice-Chairperson |
| Any other material change without a named approval category | Chairman or one Vice-Chairperson |

**Example.** Staff can approve a workshop notice. A placement poster needs leadership approval even when it appears in the same announcements section. The [existing handover plan](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/CDC-PLAN.md#L7-L19) also directs staff to verify placement figures before leadership signs off.

**Default to leadership for unclassified material changes.** This includes changing the institute identity, the recruitment process or the main recruiter inbox. The CMS must show which change requires leadership. A mixed submission follows the strictest rule, and a routine notice can proceed on its own if staff submit it separately.

**Leadership approves changes inside the CMS.** The Chairman and Vice-Chairpersons each sign in with an individual account and use a dedicated review screen. The public website stays separate.

**Publish and withdraw within 60 seconds.** After a release, visitors must see the new content within one minute. After an authorised withdrawal, the site must stop serving the affected content within one minute. This includes direct links to originals and thumbnails that the CDC controls.

## Who controls release timing

**CDC administrators and leadership control publication after leadership approval.** The Chairman or a Vice-Chairperson sets the earliest permitted release time. Administrators and leadership may schedule, postpone or manually publish the approved version at or after that time. Publishing earlier requires fresh leadership approval.

**Example.** A Vice-Chairperson clears a poster for Monday at 10 am. An administrator may move it to Tuesday without another review. A Sunday release requires leadership to approve the earlier time. Postponing the poster cancels the old scheduled release.

## Release options

**Immediate.** Approve and publish in one action. The 60 seconds start when the CMS accepts the action.

**Scheduled.** Choose the release date and time in advance. Keep the approved content and files private until then. The 60 seconds start at the scheduled time.

**Manual.** Hold the approved version privately until an authorised publisher chooses Publish. The 60 seconds start at that point.

## Proposed workflow

**Handover.** Give student assignments an end date. When an assignment ends, revoke access and keep pending drafts available for staff to reassign. Staff can prepare drafts, check sources and review affected sections.

**Check what changed.** Use the same review rules for edits to existing records, including S3 file replacements. A corrected placement total counts as a change to the figures, even if the editor describes it as a typo.

**Review the exact version.** On a phone or desktop, show what changed, the source and a preview. Offer **Approve**, **Request changes** and **Reject**. Record the reviewer, decision, version and time. If an editor changes the figures, source file or public fields, ask for a fresh review.

**Keep unrelated work moving.** If a workshop notice and a placement report arrive together, staff can publish the notice separately. If one shared edit changes multiple sections, show all its effects and apply the highest approval level it needs.

**Example.** Changing a Vice-Chair assignment can affect both Team and Contact. The [current Contact section](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/contact.tsx#L7-L31) can display a mobile number when only one person remains. The CMS should keep that number private unless someone explicitly approves its use there.

**Scheduling.** Show dates and times in Indian Standard Time, as the [current notice guidelines](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/CDC-PLAN.md#L51) do. Offer immediate publication as the default. Check for edits and withdrawals again before releasing a held or scheduled version.

**Check the latest schedule before publishing.** Verify the approved version, earliest permitted time, current schedule and withdrawal status before making content or files public. A delayed job for Monday must skip a poster that staff moved to Tuesday. Retrying the same release must not publish it twice.

**Example.** A poster scheduled for Monday at 10 am must stay private when a workshop notice goes live on Friday. Check both the original and thumbnail links before 10 am. Visitors should see the poster by 10:01 am. If the CDC withdraws the poster on Sunday, cancel its release and keep the notice online.

## Recovery after a missed release

**Record delays and notify administrators.** If a scheduled release misses the 60-second target, keep the original scheduled time and record what happened when service resumed.

**Check the current status first.** Apply withdrawals and cancellations before retrying. Skip expired or superseded versions. Respect any postponement or manual hold. Keep the item private if the CMS cannot verify its approval or timing.

| Status when service resumes | Action |
| --- | --- |
| Approved, still current and due, such as a placement report or poster | Publish automatically once. |
| Time-sensitive and still open, such as registration for a workshop | Ask an authorised publisher to confirm it is still useful. Check the deadline again before release. |
| Expired, withdrawn, cancelled or replaced | Skip the release. |

**Example.** The scheduler recovers at 10:20 am after missing three 10 am releases. Publish the valid report, hold registration closing at 10:30 am for confirmation and skip a notice that expired at 10:15 am. If registration closes before anyone confirms it, skip that notice too.

## Audit history

**Keep audit history for three years by default.** CDC administrators can change the retention period. Measure each entry from the time of the action.

**Record decisions without copying private details.** Keep the item and version, who acted and in which role, the action, reason, scheduled and actual times, and result. Include drafts, approvals, requests for changes, rejections, scheduling, publication, recovery and withdrawal. Record “directory phone removed” without keeping the previous number or a copy of the portrait in the log.

**Keep active approvals and withdrawals separate from the log.** Removing old audit entries must leave the current publication and its approval intact. A withdrawal remains in force until leadership approves restoration. An administrator changing the audit period cannot extend a student’s directory listing or restore retired contact details.

**Proposed administrator controls.** Before shortening the period, show how many entries would expire and the cutoff date. Record who changed the setting, when, why and the previous and new periods. A longer period applies to records that still exist.

## Private publishing records

**Keep publishing information and permission references in the CMS.** Editors can prepare profiles, contact fields, photos, unpublished placement figures, draft announcements and other website content. Keep original consent forms, emails and supporting evidence in institute-controlled storage outside the CMS and its S3 media library.

**Record the intended use.** For each permission, record what it covers, who checked it, the date, any expiry and a private reference to the institute’s evidence. A directory portrait and a placement poster require separate checks even when they feature the same student.

**Limit access by role.** Student editors see the clearance status for the intended use in their assigned sections. Only authorised CDC staff, administrators and leadership can see the private evidence reference. Public RGIPT source links remain separate from these references. Keep private verification details out of public snapshots, file descriptions and image metadata.

**Proposed handling when permission ends.** Block that use from future releases and flag affected live content for removal. Retire the private reference once it is no longer needed for an active use. Keep the decision in the audit history without retaining personal details or copying the evidence.

**Keep recruitment operations separate.** The [existing handover plan](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/CDC-PLAN.md#L75-L83) directs private placement workflows to the institute’s placement system. Keep CVs, applications, individual offers, salaries and shortlists there.

## Urgent withdrawal

**CDC administrators, the Chairman and Vice-Chairpersons can withdraw sensitive content immediately.** They can remove a field, file or record from public view without waiting for approval. Student editors cannot use this action.

**Restoring withdrawn content requires fresh leadership approval inside the CMS.** Publishing an older draft or restoring an earlier release must never bring back withdrawn information on its own.

### Individual withdrawals during a CMS outage

**Remove only the affected item.** If the CMS or its database is offline, a CDC administrator, the Chairman or a Vice-Chairperson can still withdraw a particular field, profile, poster or document. Keep the rest of the section and site available. The private emergency control allows withdrawals only.

**Example.** The [current gallery](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/highlights.ts#L46-L87) has two ExxonMobil announcements. The reviewer selects the exact poster by preview and programme. The system uses the item’s unique ID so the second announcement stays online.

| Withdrawing the engineering poster | Expected result within 60 seconds |
| --- | --- |
| Gallery and public data | 10 of the original 11 posters remain. Remove the selected poster, caption, alternative text and thumbnail. |
| Previously opened file links | The original and thumbnail stop serving the withdrawn images, including through older CDC paths. |
| Other content | The petroleum poster, its file links and placement statistics stay available. |

**Proposed design.** Give authorised staff a private control that can verify their identity and role independently of the CMS database. It reads an index of public items and records the selected ID, time, reason and decision maker in a separate store. Keep the reason and staff details private.

**Enforce the decision before sending content to visitors.** The public server checks blocked IDs when serving the snapshot and every related file. The current gallery [imports the poster list into browser code](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/placement-highlights.tsx#L6-L18). Replace that copy with the filtered list and retire or protect the old public image paths.

**On recovery**, apply withdrawals before any pending publication and add each decision to the audit history once. Restoring a previous release or backup must respect the separate list of withdrawals until leadership explicitly approves restoration.

**Hosting dependency.** The public host, emergency control and withdrawal store must remain reachable during a CMS outage. Test them together before promising the 60-second target in production. If staff cannot verify a withdrawal, report the delay and alert the CDC administrator.

### Proposed checks

**Keep withdrawals separate from drafts.** If a coordinator asks to remove a phone number, leave their name, branch and email visible. Remove the number from the page, call link, screen reader label and data sent to browsers. Keep the next roster in review. Recheck any pending release before it goes live.

**Verify the live result.** Check the page, public data and affected file URLs as a signed-out visitor using the usual links. Show “Pending” until verified. If checks still fail at 60 seconds, flag the delay, identify the affected links and alert staff. Record the action, reason, time and result.

**Define the limits.** The [current poster viewer](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/placement-highlights.tsx#L174-L185) links directly to each original. Check the original and thumbnail as well as the gallery. The CMS cannot recall copies people already downloaded. Older deployments, Git history and third-party posts need separate handling.

## Proposed test before launch

**Test with the CMS and its database offline.** Open both ExxonMobil posters and their direct links to populate the caches. Stop the editor and database in a test environment, then withdraw only the engineering poster. Start the clock when the emergency control accepts the action and check the three results above as a signed-out visitor. Repeat the checks after recovery and rollback.

**Test scheduled releases without visitors.** Schedule a poster for 10 am IST. Confirm that the original and thumbnail remain private before 10 am. Close the editor and leave the site idle. By 10:01 am, a signed-out check using the ordinary public links should find the new caption and both images.

# Hosting and handover

**Keep the system portable.** The CDC needs to be able to move the site, CMS, database and media between local development, a cloud host and an institute server. The [current website](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/README.md#L25) needs a new build for every production content change.

## Published snapshots

**The public website reads the current published snapshot.** The CMS creates a versioned set of approved content and stable links to the files due for release. Next.js reads the active snapshot and the files it permits. It needs no CMS login, database credentials or live connection to the editing service. Old snapshots, drafts and unpublished files stay private.

**Availability depends on the public host and storage.** If the editor or database goes offline, visitors can still read the current snapshot with emergency withdrawals applied. Keep ordinary edits and publication on hold until the CMS can verify approvals and schedules again.

## Application architecture

**Keep the existing Next.js site and add a separate custom CMS.** Use React and Express with TypeScript in the same repository. PostgreSQL stores revisions, approvals and review history. S3 holds documents and photos. The public site stays read-only.

**Proposed engineering design.** Use one API codebase for the editor and the scheduled worker. Give the emergency control its own access path outside the editor database. Keep provider configuration separate so incoming developers can change hosts.

[RGIPT CDC CMS · Data model, APIs and editor screens](./architecture.md)

**Prepare and activate a complete version.** Apply the approved change to the latest published content. Check current withdrawals, visible fields, internal links and media before switching the public site to the new version in one step. If another change went live during preparation, repeat those checks against the newer version. Routine edits should require no code build.

**Example.** The CDC schedules a placement poster for Monday at 10 am. A new coordinator roster is still under review. At release, visitors see the poster, caption and thumbnail together. The roster remains private. A scheduled task should run even when nobody visits.

**Handle failures and rollback safely.** If a routine update fails, keep the last working version available. If staff restore an older version, generate a fresh snapshot that still excludes withdrawn information and retired contact details. Block access to withdrawn files even if a later release fails.

**Validate the full page before release.** Build the menu, section links and scroll highlight from the same ordered list of visible sections. Check every visible internal link against the final snapshot, including administrator overrides. Omit empty lists and prevent broken links.

**Test the public boundary.** Withdraw a poster, then attempt to restore a version that contained it. Check the gallery, page data, original and thumbnail links as a signed-out visitor. Stop the editing service during a separate test and check that visitors can still see the current public release.

## CDC ownership and annual handover

**CDC administrators and student developers run the system together.** The CDC manages its own infrastructure and annual handover using institute-owned accounts, independently of central IT. Technical access alone gives no authority to approve, publish or withdraw website content.

### Proposed division of responsibilities

**CDC administrators** retain account ownership and recovery access for the repository, hosting, database and S3. Name a primary administrator and a backup. Assign editorial access by section and term, transfer open drafts and remove departing users’ access.

**Student developers** maintain the code, deployments and backup jobs. They document recovery steps and practise restoring the system with the incoming team. Give each developer individual access for their term so a graduating student never holds the only way to recover a service.

**Annual handover check.** Have an incoming developer restore test data and media in an isolated environment with a CDC administrator. Confirm the active release and repeat scheduling and withdrawal tests. Check that outgoing developers and editors lose access, including existing sessions, while administrators can still recover each service.

# Engineering review

**Prove selective withdrawal first.** The proposed roadmap starts with an isolated test of two posters from the same employer, then covers access, the first publication, people and S3, all templates, migration and handover. Each milestone has a test before the team proceeds.

**Before launch**, reconcile the imported content with the version approved by the CDC. Verify role boundaries, publication and withdrawal timing, recovery after an outage and a full restore with incoming maintainers. The current public website should remain available during this work.

# Deferred

**Production host.** RGIPT has yet to choose a host. Revisit the choice when the institute confirms which services it can support. Before launch, verify that the host can run scheduled jobs, retain media and backups, and serve changes or remove files within 60 seconds, including cached copies. Static hosting would need a separate service to automate releases.
