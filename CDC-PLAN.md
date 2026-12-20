# RGIPT Bengaluru CDC · Content and handover plan

## Purpose

Serve the Bengaluru campus. Employers should be able to identify relevant programmes and send a role to the CDC. Students should find the correct policy, forms, training information and people to contact. Use the shared office email as the stable point of contact when student coordinators change.

## Page order and ownership

| Section | What the visitor sees | Maintenance |
| --- | --- | --- |
| Welcome | Campus identity, full-colour photographs and two actions for employers and students | CDC office reviews the copy and images annually |
| Quick links | Brochure, dated policy, programme guide and team directory | Check the PDF size, language, year and scope every time a document changes |
| Programmes | BBA, MBA, M.Tech and doctoral study with expandable descriptions | Academic office verifies the catalogue and confirms each hiring cohort separately |
| Recruiters | How to submit an opening, arrange a talk, interview candidates and confirm offers | Placement officers verify the process, mailbox and any changes to the recruitment channel |
| Placement outcomes | Campus figures, reporting date, definitions, source and approved recruiter list once supplied | Placement officer prepares each dated report, chairperson signs off |
| Student resources | Policy, registration links, counselling and time-sensitive announcements | CDC staff confirm applicable forms and remove closed notices at expiry |
| Team | CDC staff with official contact links, followed by student coordinators | CDC office reviews at every change of role or term |
| Contact | Office mailbox, Bengaluru address and campus map | Institute administration verifies directions and address |

## Pending content for the first release

The current placeholders have an explicit empty state in [campus.ts](apps/web/content/campus.ts). The public page never substitutes institute-wide results for Bengaluru figures.

1. **Placement report and recruiters.** Replace `bengaluruReport: null` with a complete record conforming to `Report`. Provide the academic year, date, source URL, total students and how they were counted, unique students placed, verified employer count, explanatory notes and participating organisations approved for publication. Check that placed students fit the denominator. Report internships and offers separately. State how off-campus offers are counted. Verify recruiter name and logo permissions before introducing a logo strip. Maintain archived reports outside the current snapshot.
2. **Notices.** Add approved titles, dates and public links to `notices`. Use Indian Standard Time for deadlines. Currently the team must remove expired notices manually. The future CMS should do that automatically.
3. **Student coordinators.** Add only confirmed names, programmes and institute email addresses to `coordinators`. Obtain consent and review the list every term.
4. **Documents.** The brochure linked by the Bengaluru site is labelled 2026–27. It contains material for more than one programme or campus. The Bengaluru placement policy reviewed is labelled 2025–26. Replace the policy link and its visible year together when CDC issues the next document. Check the forms with CDC before promoting them as current.
5. **Optional additions.** Collect original recruiter testimonials with permissions, department-specific batch profiles and a short FAQ based on enquiries. Add them only when someone is responsible for maintaining them.

## Visual system

White is the main page surface. Blue anchors navigation and primary actions. Green marks section labels and orange provides small accents. Preserve the natural colour of the photography and the official emblem. The campus gallery changes only when the visitor operates its controls. The header follows the reader, and the page uses normal scrolling, keyboard navigation and reduced-motion preferences.

## Sources and approvals

- [Bengaluru campus](https://www.rgipt.ac.in/en/page/bengaluru), [CDC overview](https://www.rgipt.ac.in/en/page/overview-tp-eib), [programme catalogue](https://www.rgipt.ac.in/en/page/eib-programmes-offered) and [campus map](https://www.rgipt.ac.in/en/page/bengaluru-campus-map).
- [CDC staff and portraits](https://www.rgipt.ac.in/en/page/cdc-people) and [CDC contact directory](https://www.rgipt.ac.in/en/page/cdc-contact-us). Only the main CDC staff list is used. The roster may change, so reconfirm before publication.
- [Placement brochure 2026–27](https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf), pages 4 and 6 for the academic building photos, page 8 for the hiring process. [Placement policy](https://www.rgipt.ac.in/pdf/EIB/Placement-Policy.pdf) and [student downloads](https://www.rgipt.ac.in/en/page/student-downloads).
- [Institute emblem](https://www.rgipt.ac.in/images/Logo-RGIPT-white.png), [Bengaluru entrance](https://www.rgipt.ac.in/site/writereaddata/siteContent/202605181624550991blr.jpg) and [MBA brochure](https://www.rgipt.ac.in/site/writereaddata/siteContent/202512031537344564MBA-Admission-2026_Brochure.pdf) for the convocation image. Confirm image rights and campus attribution for public release.
- [DM Sans](https://fontsource.org/fonts/dm-sans) is provided locally under its [font licence](apps/web/app/dm-sans-license.txt).

## How peer sites informed the design

[IIT Kanpur](https://spo.iitk.ac.in/companies) separates employer and student tasks. [NIT Tiruchirappalli](https://www.nitt.edu/home/academics/departments/tp/) gives context to placement percentages. [IIIT Delhi](https://iiitd.ac.in/placement/stats) separates offers and internships. [IIIT Allahabad](https://placement.iiita.ac.in/) makes academic profiles available to recruiters. [BITS Pilani](https://www.bits-pilani.ac.in/placements/pilani/) explains each employer step. These patterns guide the site structure. Every local figure must come from RGIPT Bengaluru.

## Future editorial architecture

The public Next.js application is the only implemented workspace. It has no login, write endpoints or database credentials. Preserve that boundary.

- Add a separate React editor and Express service when CDC is ready. Use institute-owned accounts. Express should enforce authorisation and own validation, updates, uploads and publication. Use a separate PostgreSQL migration role and versioned migrations.
- Coordinators prepare drafts, staff check sources, and the designated publisher approves changes. Log decisions, allow rollback and remove departing members' access.
- For infrequent edits, have publication generate a validated, public-only snapshot and trigger a rebuild. Keep serving the previous good release if validation or deployment fails. If frequent updates require direct data reads, limit the public server to SELECT on approved PostgreSQL views and invalidate the affected cache on publication.
- Store uploads durably. Keep draft media and private records inaccessible from public URLs. Test database and media restoration before handover.
- Do not introduce recruiter accounts, applications, CV storage, shortlists or interview scheduling into the welcome page. Use the institute's approved placement system for private workflows.
