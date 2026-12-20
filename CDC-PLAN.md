# RGIPT Career Development Cell · Content and handover plan

## Purpose

The Career Development Cell serves all RGIPT campuses from its Bengaluru office. Employers should be able to send an internship or a full-time opening to the CDC. Students should find the correct policy, forms, training information and people to contact. Use the shared office email as the stable point of contact when student coordinators change.

## Page order and ownership

| Section | What the visitor sees | Maintenance |
| --- | --- | --- |
| Welcome | Institute identity, full-colour photographs of Bengaluru and two actions for employers and students | CDC office reviews the copy and images annually |
| Quick links | Brochure, Bengaluru placement policy, student coordinators and the CDC directory | Check the PDF size, language, year and scope every time a document changes |
| Recruiters | How to submit an opening, arrange a talk, interview candidates and confirm offers | Placement officers verify the process, mailbox and any changes to the recruitment channel |
| Placement outcomes | Bengaluru students eligible and placed, calculated rate, academic year and report link | Placement officer prepares each dated report, chairperson signs off |
| Student resources | Policy, registration links, counselling and time-sensitive announcements | CDC staff confirm applicable forms and remove closed notices at expiry |
| Team | CDC staff and student coordinators, followed by a separate Jais internship directory | CDC office reviews at every change of role or term |
| Contact | Office mailbox, Bengaluru address and campus map | Institute administration verifies directions and address |

## Pending content for the first release

Keep the scope visible on each campus-specific policy, report and directory. The placement figures currently cover only Bengaluru.

1. **Placement updates.** The [2024–25 annual report](https://www.rgipt.ac.in/pdf/Annual-Reports/2024-25.pdf#page=421) lists 123 eligible students and 79 placed at Bengaluru on printed page 138. The page calculates 64.2% from these counts. When a newer campus report is approved, update the year, both counts, PDF link, printed page and file size together in `bengaluruReport`. Leave recruiter counts out until Bengaluru figures are confirmed.
2. **Notices.** Add approved titles, dates and public links to `notices`. Use Indian Standard Time for deadlines. Currently the team must remove expired notices manually. The future CMS should do that automatically.
3. **Student coordinators.** Update the [Bengaluru roster](apps/web/content/coordinators.ts) each term. Include the name, department code, branch where distinct and RGIPT email. Omit personal contact details. An optional `photo` points to an approved WebP portrait by filename without the extension. The site uses a neutral avatar by default.
4. **Documents.** The brochure linked by the Bengaluru site is labelled 2026–27. It contains material for more than one programme or campus. The Bengaluru placement policy reviewed is labelled 2025–26. Replace the policy link and its visible year together when CDC issues the next document. Check the forms with CDC before promoting them as current.
5. **Optional additions.** Collect original recruiter testimonials with permissions, department-specific batch profiles and a short FAQ based on enquiries. Add them only when someone is responsible for maintaining them.

## Visual system

White is the main page surface. Blue anchors navigation and primary actions. Green marks section labels and orange provides small accents. Preserve the natural colour of the photography and the official emblem. The campus gallery changes only when the visitor operates its controls. The header follows the reader, and the page uses normal scrolling, keyboard navigation and reduced-motion preferences.

## Sources and approvals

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
