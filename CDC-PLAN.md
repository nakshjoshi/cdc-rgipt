# RGIPT Career Development Cell · Content and handover plan

## Purpose

The Career Development Cell serves all RGIPT campuses from its Bengaluru office. Employers should be able to send an internship or a full-time opening to the CDC. Students should find the correct policy, forms, training information and people to contact. Use the shared office email as the stable point of contact when student coordinators change.

## Public routes and ownership

The welcome page explains who the CDC serves. Visitors can go straight to the task they came for using the main navigation. The [shared layout](apps/web/app/layout.tsx) owns the masthead, navigation, skip link and footer.

| Destination | Content | Maintenance |
| --- | --- | --- |
| [Home](apps/web/app/page.tsx) · `/` | Campus gallery, employer and student actions, introduction, selected past recruiters and contact details | Review the gallery annually. The first 12 employers come from the full directory in display order. |
| About · `/#about` | CDC services, Chairperson’s draft, About RGIPT, reasons to hire and student achievements | Keep the draft label until the Chairperson approves the copy. Maintain examples across departments in one place. |
| [Recruiters](apps/web/app/recruiters/page.tsx) · `/recruiters` | Share a role, brochure, recruitment process, employer directory and campus facilities | Placement officers verify the process and brochure. Maintain the campus labels with the photographs. |
| [Placements](apps/web/app/placements/page.tsx) · `/placements` | Dated institute figures, field charts and tables, report archive and placement highlights | Verify each report and the consent for every poster. Keep the figures on this page. |
| [Students](apps/web/app/students/page.tsx) · `/students` | Placement policy, registration forms, counselling, notices and Bengaluru coordinator directory | Verify the policy year and campus. Update the roster each term and remove expired notices. |
| [Team](apps/web/app/team/page.tsx) · `/team` | Bengaluru staff, Jais internship contacts and a link to student coordinators | Check appointments and contacts whenever a role changes. |
| Contact us · `/#contact` | Office and leadership inboxes, one named phone line per Vice-Chairperson and a link to the team | Edit staff records once in [campus.ts](apps/web/content/campus.ts). Check the mobile and faculty office labels. |

The [header](apps/web/components/header.tsx) maps old Home bookmarks to the new pages. For example, `/#facilities` opens `/recruiters#facilities` and `/#student-coordinators` opens `/students#student-coordinators`. Browsers handle fragments locally, so these compatibility links require JavaScript. Share the new URLs directly. The short-lived `/about` path redirects to `/#about`.

## Updating placement reports

Use the [RGIPT placement archive](https://www.rgipt.ac.in/en/page/rgipt-placement-status) for the [season data](apps/web/content/placements.ts). Open the original PDF, verify the campus scope, date and units, and add the newest report first. Preserve the dated source URL and size. Run `npm test` before publishing and check the chart and table against the PDF.

| Season | Public measure | Interpretation |
| --- | --- | --- |
| 2026–27 | 114 of 345, as of 12 Dec 2026 | Students who opted for jobs. The report includes 10 off-campus offers. |
| 2025–26 | 268 of 379, as of 20 Jun 2026 | Eligible students. The report includes 50 off-campus offers. |
| 2024–25 | 135 of 184, as of 16 Sep 2025 | Eligible students. The [PDF](https://www.rgipt.ac.in/site/writereaddata/siteContent/202509161727502061PlacementData_16-09-2025.pdf) prints 74%. The calculated figure is 73.4%. Keep both visible until RGIPT clarifies. |
| 2023–24 | 82 placement entries | The 8 Aug 2024 report marks placements as ongoing. |
| 2022–23 | 97 placement entries | Employer rows summed within each programme. |
| 2021–22 | 104 placement entries | 43 petroleum, 39 chemical and 22 MBA. Engineering counts include B.Tech and M.Tech. Engineering compensation covers B.Tech only. |

Keep the annual report's Bengaluru-only data separate. The three newer placement reports give programme totals without separate campus counts. Sum related tracks within computer science and IT, electrical and electronics, and chemical engineering. Reconcile both counts with the report totals before calculating the percentage to one decimal place. Count numbered recruiter entries. Keep multiple offers separate, using only the numeric entries when the report omits the total. The older employer tables cannot establish unique students placed or an eligible cohort. Show those totals without a rate.

### What to publish next

1. **Participation and outcomes.** Request campus and institute totals for eligible students, students who opted in, unique students placed and total offers. Add trends when the cutoff date and population match across seasons. Label provisional figures.
2. **Compensation and role mix.** Request median and middle 50% annual CTC, broad job families and sectors. The current editorial convention omits compensation summaries for groups with fewer than ten placements. Review overlapping groups and totals together so a reader cannot reconstruct a small group's figures by subtraction. Omit individual compensation, employer-level pay, shortlists and offer letters.
3. **Internships.** Track internship participants, pre-placement offers and acceptances separately. Show a conversion percentage only when both counts refer to the same intern cohort.
4. **Employer engagement.** Request distinct participating recruiters and returning recruiters, with a documented definition. Obtain clearance for employer testimonials and standalone logos. Keep approved social announcements separate from the statistical data. Never derive hiring totals from poster appearances or link a person's directory record to a hiring outcome.

### Maintaining the gallery

Each entry in [highlights.ts](apps/web/content/highlights.ts) points to a full square JPEG and a 144px WebP thumbnail under `public/images/placements`. Preserve the original artwork. Use an ID that distinguishes two posts from the same employer. Include the substantive text of the announcement in the alternative text. Verify the graduating class separately from programme start dates. Update the class heading when rotating the gallery. Slides change on visitor input only.

## Pending content for the first release

Keep the scope visible on each campus-specific policy, report and directory.

1. **Placement updates.** The [2024–25 annual report](https://www.rgipt.ac.in/pdf/Annual-Reports/2024-25.pdf#page=421) lists Bengaluru data separately on printed page 138. The campus-only card was retired. Keep the public results based on the institute placement reports.
2. **Notices.** Add approved titles, dates and public links to `notices`. Use Indian Standard Time for deadlines. Currently the team must remove expired notices manually. The future CMS should do that automatically.
3. **Student coordinators.** Update the [Bengaluru roster](apps/web/content/coordinators.ts) each term. Match approved contacts by institute email. Keep department and branch separate even when they share a name. The CDC confirmed Chemical Engineering for the five blank branch entries. Include only approved phone numbers and RGIPT addresses. Set `photo` to an approved local WebP path such as `students/first-last` without the extension. Omit it for a neutral avatar when identity or photo approval is uncertain.
4. **Documents.** The brochure linked by the Bengaluru site is labelled 2026–27. It contains material for more than one programme or campus. The Bengaluru placement policy reviewed is labelled 2025–26. Replace the policy link and its visible year together when CDC issues the next document. Check the forms with CDC before promoting them as current.
5. **Optional additions.** Collect original recruiter testimonials with permissions, department-specific batch profiles and a short FAQ based on enquiries. Add them only when someone is responsible for maintaining them.

## Visual system

White is the main page surface. Blue anchors navigation and primary actions. Green marks section labels and orange provides small accents. Preserve the natural colour of the photography and the official emblem. The campus gallery changes only when the visitor operates its controls. The header follows the reader, and the page uses normal scrolling, keyboard navigation and reduced-motion preferences.

## Sources and approvals

- The current placement gallery uses 11 RGIPT announcements supplied for the Class of 2027. The coordinator roster and public contact clearance were supplied separately. The Chairman's mobile number and the shared vice-chairperson inbox were supplied directly.
- Student portrait sources include the supplied captioned posters, [AIChE RGIPT](https://www.aichergipt.com/About), the [RGIPT HMEL Quest announcement](https://www.rgipt.ac.in/site/writereaddata/siteContent/20251126153715390138.pdf) and named public profiles for [Samarth V Dwivedi](https://github.com/Samarth21oct) and [Anmol Chandra](https://github.com/anmolchandra04). Use the coordinator groups in the [placement brochure](https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf#page=23) and the [CSD course structure](https://rgipt.ac.in/site/writereaddata/siteContent/202511171503421624CSD-2023-27.pdf) when maintaining labels.

- [Bengaluru campus](https://www.rgipt.ac.in/en/page/bengaluru), [CDC overview](https://www.rgipt.ac.in/en/page/overview-tp-eib) and [campus map](https://www.rgipt.ac.in/en/page/bengaluru-campus-map).
- [CDC staff and portraits](https://www.rgipt.ac.in/en/page/cdc-people) and [CDC contact directory](https://www.rgipt.ac.in/en/page/cdc-contact-us). The project roster lists Dr. Arjun Deo and Dr. Karan Malik as vice-chairpersons. Dr. Malik’s vice-chairperson role was supplied separately. The directory lists him for Chemical Engineering among the seven Jais contacts for first- and second-year B.Tech internships. The faculty office lines for [Dr. Srivastava](https://www.rgipt.ac.in/faculty/Faculty/FacultyProfile?Sid=Kr%2F2STObRig%3D) and [Dr. Malik](https://www.rgipt.ac.in/faculty/Faculty/FacultyProfile?Sid=3vxn4llYTC4%3D) come from their faculty profiles. Reconfirm roles with the CDC before publication.
- [Placement brochure 2026–27](https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf), pages 4 and 6 for the academic building photos, page 8 for the hiring process. [Placement policy](https://www.rgipt.ac.in/pdf/EIB/Placement-Policy.pdf) and [student downloads](https://www.rgipt.ac.in/en/page/student-downloads).
- [Institute emblem](https://upload.wikimedia.org/wikipedia/en/9/91/Rajiv_Gandhi_Institute_of_Petroleum_Technology.png), [Bengaluru entrance](https://www.rgipt.ac.in/site/writereaddata/siteContent/202605181624550991blr.jpg) and [MBA brochure](https://www.rgipt.ac.in/site/writereaddata/siteContent/202512031537344564MBA-Admission-2026_Brochure.pdf) for the convocation image. Confirm image rights and campus attribution for public release.
- [DM Sans](https://fontsource.org/fonts/dm-sans) is provided locally under its [font licence](apps/web/app/dm-sans-license.txt).

## How peer sites informed the design

[IIT Kanpur](https://spo.iitk.ac.in/companies) separates employer and student tasks. [NIT Tiruchirappalli](https://www.nitt.edu/home/academics/departments/tp/) gives context to placement percentages. [IIIT Delhi](https://iiitd.ac.in/placement/stats) separates offers and internships. [IIIT Allahabad](https://placement.iiita.ac.in/) makes academic profiles available to recruiters. [BITS Pilani](https://www.bits-pilani.ac.in/placements/pilani/) explains each employer step. These patterns guide the site structure. Source each figure from an RGIPT report that explicitly covers the campus and year shown.

## Future editorial architecture

The public Next.js application is the only implemented workspace. It has no login, write endpoints or database credentials. Preserve that boundary.

- Add a separate React editor and Express service when CDC is ready. Use institute-owned accounts. Express should enforce authorisation and own validation, updates, uploads and publication. Use a separate PostgreSQL migration role and versioned migrations.
- Coordinators prepare drafts, staff check sources, and the designated publisher approves changes. Log decisions, allow rollback and remove departing members' access.
- For infrequent edits, have publication generate a validated, public-only snapshot and trigger a rebuild. Keep serving the previous good release if validation or deployment fails. If frequent updates require direct data reads, limit the public server to SELECT on approved PostgreSQL views and invalidate the affected cache on publication.
- Store uploads durably. Keep draft media and private records inaccessible from public URLs. Test database and media restoration before handover.
- Do not introduce recruiter accounts, applications, CV storage, shortlists or interview scheduling into the welcome page. Use the institute's approved placement system for private workflows.
