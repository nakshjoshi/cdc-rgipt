# RGIPT CDC website · Editable content by section

The [current homepage](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L326-L345) uses four data files, plus text, links and media inside the components. A production edit [currently needs a build and deployment](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/README.md#L25). The CDC has chosen approved templates. The fields and checks below are proposals for review.

# What editors can change

Each template would have a heading, optional supporting text, a position and a visibility setting. Editors could select which entries and fields appear. The website would handle fonts, spacing, mobile layouts and keyboard controls.

## 1. Identity and navigation

Edit the institute and CDC names, emblem, browser icon, page title, description, menu labels and Contact button. Choose which visible sections appear in the menu. Keep stable link targets when a heading changes. See the [header](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/header.tsx#L98-L141) and [page metadata](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/layout.tsx#L13-L19).

## 2. Welcome and campus gallery

Edit the introduction, action labels and destinations. Add, replace, order or retire campus photos with location, caption and alternative text. Keep the CDC’s Bengaluru base distinct from its service to all campuses. See the [welcome section](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L92-L119) and [gallery content](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/campus.ts#L22-L38).

## 3. Quick links and documents

Maintain one record per brochure, policy, form or external link. Reuse the record with a short label for each location. The [placement policy appears twice](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L34-L69).

**RGIPT documents.** Store approved copies in S3 and retain the official source URL for each version. Show the CDC copy as the main download and offer “RGIPT source” as a separate link. Record the title, audience, campus, year, file type, size and date checked. Keep web forms linked to the service where students complete them.

## 4. Recruiters

Edit the recruitment steps, their order, the call to action and the email template. The office mailbox, subject and requested details should feed both “Share a role” buttons. See the [email template](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L71-L90) and [recruitment steps](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/campus.ts#L40-L57).

## 5. Placement statistics and reports

Edit the season, campus scope, reporting date, source PDF, file size and source notes. Record whether the report counts eligible students, students who opted in, or placements listed by employer. Maintain the placed count, group size, figures by field, recruiter count, multiple offers, off-campus offers, published percentage and any approved pay summaries. See the [report types](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/placements.ts#L1-L36).

Generate the charts, table and calculated rate from the same figures. Keep the source rate separate. In 2024–25, the PDF reports 74%, the counts give 73.4%, and the separate Bengaluru report gives 64.2%. Skip the rate when a report lacks a student total. Preserve [checks on these distinctions](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/tests/content.test.mjs) and review the [current pay disclosure limits](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/CDC-PLAN.md#L36-L41).

## 6. Placement and internship highlights

Edit the graduating class, company, announcement type, programmes, poster, caption, alternative text and order. The [class label](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/placement-highlights.tsx#L92-L99) currently lives separately from the [poster list](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/highlights.ts). Group each poster’s thumbnail, enlarged view and optional download under the same approved S3 version. Keep announcements separate from placement totals.

**Identify each announcement separately.** Show the poster preview and programme alongside the company. Link the caption, alternative text, thumbnail, enlarged view and download to that announcement’s ID. An employer can appear more than once.

## 7. Student resources and notices

Edit the heading, guidance, photograph and alternative text, links, counselling email subject, notice titles, dates, destinations, expiry and empty message. Match each policy to its campus and year. See [student resources](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L167-L215).

**Missed notices.** The [current notice record](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/campus.ts#L172) has one date label. Store the scheduled release and expiry as separate times. Mark time-sensitive notices for confirmation after an outage, and show the deadline when a publisher reviews a delayed notice.

## 8. CDC leadership, faculty and administration

Maintain a person’s name, portrait, position, institute email and labelled phone numbers once. Assign roles, campus, term, display order and shared mailboxes separately. Review which contact details appear under Team and Contact. See [office and committee records](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/campus.ts#L59-L160).

## 9. Bengaluru student coordinators

Maintain each roster by term and campus. Edit names, institute emails, phone numbers, portraits and full department and branch names. Keep department and branch distinct even when they match. Build search, filters and counts from published entries. See the [roster](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/content/coordinators.ts#L1-L31) and [directory](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/student-directory.tsx).

## 10. Jais internship contacts

Edit eligible years, programmes, committee and department assignments, order, portraits and contact fields. Reuse a person who also serves the CDC. Both are [currently grouped under Team](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L283-L324).

**Proposed visibility rule.** Let editors keep the Jais section visible independently of the main staff directory. If staff hide the directory, retarget the approved internship link to the Jais section and check that its heading remains accessible.

## 11. Contact and footer

Edit office information, shared inboxes, leadership contacts, address, map, calls to action, footer text and institute URL. Include the [background image](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/contact.module.css#L8-L17). The [current contact logic](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/contact.tsx#L7-L30) shows a mobile number when a group has one member. A change in membership alone should never make another person’s number public.

# Three reusable templates at launch

The CDC selected these three templates in addition to the 11 existing areas. The fields and checks below are proposed for review.

## Message with an optional photograph

Allow a title, message or quotation, optional portrait with alternative text, author, designation and organisation. A Chairman’s message and an approved recruiter testimonial can share the [existing text and image layout](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/page.tsx#L167-L182). Preserve the original author and designation when leadership changes.

## Resources and downloads

Choose approved documents or links, add an audience, campus, year and short description, then set the order. Show the file type and size where relevant. The [existing quick links](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/app/globals.css#L280) use four desktop columns. Test one, three and five resources with long titles. Hide an empty list and any link to it.

## Frequently asked questions

Edit and reorder questions, answers and optional links to approved resources. Reuse the [expandable explanation in the placement explorer](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/apps/web/components/placement-explorer.tsx#L275-L308). Verify keyboard access, mobile layouts and both themes.

# Shared S3 media library

Show editors a preview, type, size, version, approval state and every authorised place that uses the file. Let editors set alternative text for each use, including a decorative option for backgrounds. Replacing a shared photo should show which sections will change and require approval for those uses.

**Separate the public source from private permission records.** Store the verification status for each use. Only authorised reviewers can see the private evidence reference. The original consent document stays in institute-controlled storage outside the CMS. An official public source, such as an RGIPT PDF, can still appear on the website.

**Migration check.** Account for 49 existing images, including the emblem, portraits, gallery, graduation photo and 11 posters with 11 thumbnails. Check the Contact background and browser icon too. Update the [current file and URL tests](https://github.com/nakshjoshi/cdc-rgipt/blob/55bc2f2d05273b05989d3dc36758c47690e44fbd/tests/content.test.mjs) to verify approved versions and permitted sources.

**Document check.** Match all nine approved S3 copies to the official RGIPT sources. Check the brochure, policy, six placement seasons and annual report. Keep the Bengaluru annual report links pointed to PDF page 421 and label the reference as printed page 138.

# Cases to test with CDC reviewers

- **Hide and restore a directory.** Hide student coordinators. Check that Quick links, Students and Contact have no broken destinations. Restore the directory and check that automatic links return while approved manual choices remain in place.

- **Update a shared policy.** Simulate RGIPT replacing its policy at the same URL. Check that both CDC links still open the previously approved S3 copy during review. Release the new PDF and year together, then check both links and the separate RGIPT source.

- **Correct a placement report.** Check the PDF, figures, chart and archive together before publishing. Verify that other seasons stay unchanged. Withdrawing the report should remove its CDC download and public source link while preserving the source reference for reviewers.

- **Check who can approve.** Have a student submit a workshop notice and a placement poster. Staff can approve the notice independently. Confirm that the poster waits for the Chairman or a Vice-Chairperson, even if the student puts it in a notice. Repeat with a change to a placement figure marked as a spelling correction.

- **Check the approval fallback.** Change the shared recruiter inbox in a routine notice draft. Show both affected “Share a role” links. Confirm that staff cannot approve the combined change until the Chairman or a Vice-Chairperson reviews it. A separately submitted routine notice keeps its normal approval route.

- **Postpone a poster.** Approve Monday at 10 am as the earliest release. Check that an administrator can reschedule for Tuesday and cannot publish on Sunday. Run the original Monday task again and check that the page, poster and thumbnail stay private. On Tuesday, confirm that only one copy appears.

- **Recover a missed schedule.** Restore the scheduler at 10:20 am. Check that a due report appears once, an open workshop notice waits for confirmation and expired or withdrawn items stay private. Let the workshop deadline pass, then try to confirm it. Check that the CMS skips the notice, records the delay and alerts the administrator.

- **Withdraw a phone number.** Keep the approved name and email. Check that the new public page, search data, call links and browser downloads omit the number. Recheck this after restoring a previous release.

- **Replace a portrait.** Preview the new version in the CMS. Check that visitors still see the existing portrait until approval and release. Withdraw the photo and verify that cached links stop serving it within 60 seconds, including after a rollback.

- **Check a permission after handover.** Give an incoming student editor access to placement highlights. Confirm that the editor can check whether a poster is cleared and cannot retrieve its private evidence reference. Verify that an authorised reviewer can find the reference and that it never appears in the public page, snapshot or downloaded image.

- **Check the technical handover.** Give an incoming developer access to a test deployment. Restore a sample backup with a CDC administrator, remove outgoing access and verify that the incoming team can maintain the site. Check that a developer role alone cannot approve a roster, publish a poster or withdraw content.

- **Withdraw one of two posters from the same company.** With the CMS and database offline, withdraw `exxonmobil-engineering`. Verify that `exxonmobil-petroleum` remains available and the gallery count changes from 11 to 10 within 60 seconds. Check both posters’ direct links and the public data, then repeat after recovery and rollback.

- **Retire the last poster.** Keep the record available to authorised editors and remove the empty carousel and its links from the public page. Check access to the original file and thumbnail separately.

- **Replace a batch.** Prepare the next roster privately. After the change, verify that public search and counts cover only active coordinators. Check that the former coordinator’s private archive contains only name, department, branch, role and tenure. Remove unused contact details and portraits. Confirm that a separately approved poster remains available and an old draft cannot restore retired details.

- **Test audit retention.** Use sample records just inside and outside the three-year cutoff. Change the period as a CDC administrator and check that a student editor cannot change it. After old entries expire, confirm that an active report stays approved and a withdrawn number stays hidden even after rollback. Check that the audit text contains no old phone number or photo.

- **Add a section.** Try a new FAQ between Students and Team using an approved template. Preview its links, mobile layout and both themes before publishing.
