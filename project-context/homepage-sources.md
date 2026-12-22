# Public website review

The [route and content guide](../CDC-PLAN.md#public-routes-and-ownership) maps the sections to their current pages. Home includes About and student achievements. Recruiters includes facilities. Placement figures and posters live on Placements.

These changes apply to the original Next.js site under `apps/web`. It remains separate from the Phase 4 CMS and preview. Use [About content](../apps/web/content/about.ts) to revise the copy and [campus contacts](../apps/web/content/campus.ts) to update the directory.

## Editorial review

The Chairperson’s message is proposed wording for Dr. Jaya Srivastava to review. Keep the draft label until she approves the wording. Neither brochure includes a signed Chairperson’s message. The institute brochure contains a Director’s message on PDF page 5. The CSE brochure contains messages from the Director and Head of Department on PDF pages 4–5.

Use the CDC role addresses for the Chair and both Vice-Chairpersons in the Bengaluru team and contact sections. The Chemical Engineering contact for Jais internships remains a separate departmental assignment. The project owner extended the Jais internship directory to cover first-, second- and third-year B.Tech students. The seven contacts are unchanged.

## Sources for About and Why RGIPT

Page numbers refer to the PDF viewer.

- [RGIPT placement brochure 2026–27](https://rgipt.ac.in/pdf/CDC/Placement_Brochure_2026-27.pdf) covers institute status and disciplines on pages 3–4, leadership and CDC responsibilities on pages 6–7, recruitment on page 8, and internships, industry teaching and technical subjects on pages 12–17. The [CDC overview](https://www.rgipt.ac.in/en/page/overview-tp-eib) describes the Cell’s services.
- The supplied *CSE Placement Brochure 2023-27.pdf* describes the institute on the About page, computer science on page 6 and the curriculum and student experience on printed page 17. The four group photographs and selected achievements in [student-achievements.ts](../apps/web/content/student-achievements.ts) come from printed pages 9–10 (PDF pages 11–12). Keep these examples separate from institute placement totals.
- The public achievements and recruiter sections serve all departments. Add approved material from other programmes to these same sections. Keep source details here and in the [recruiter source register](recruiters.md).
- Keep the placement policy, student coordinator shortcut and registration forms together in the Students section. Placement statistics use the six institute reports. The standalone 2024–25 Bengaluru annual report box was removed at the project owner’s request.

## Campus sources

| Campus | Facilities | Image |
| --- | --- | --- |
| Bengaluru | [Energy Institute laboratories](https://www.rgipt.ac.in/en/page/laboratories-eib) lists software, renewable energy and electric vehicle labs. | [IT lab](https://www.rgipt.ac.in/images/EIB/IT%20Lab.jpg) on the institute website. |
| Jais | [Centre for Computation and Information System](https://rgipt.ac.in/article/en/centre-for-computation-and-information-system) covers the programming labs, computing cluster and research applications. | Front cover of the supplied CSE placement brochure. |
| Sivasagar | [Assam Energy Institute placement brochure 2025–26, page 9](https://rgipt.ac.in/pdf/AEI/TP/TP-BROCHURE_2025-26.pdf#page=9) lists the workshop, laboratories, library and conference hall. | [Sivasagar entrance photograph](https://www.rgipt.ac.in/site/writereaddata/siteContent/202605181637105660Sivasagar.jpg) from the [institute campus portal](https://www.rgipt.ac.in/en/page/home-bangalore-campus). |

## Homepage media

[The public site](../apps/web/content/campus.ts) lists the photos in display order. The first three are the supplied Bengaluru Energy Institute, Jais courtyard and Jais portico views. The original Bengaluru photo already in the repository matched the supplied image. The removed entrance view remains available in the repository. Each photo has a position for the cover crop, a location caption and alternative text. The masthead uses a local Noto Sans Devanagari subset and its [licence](../apps/web/app/rgipt-devanagari-license.txt).

For a silent film, put the approved file under `apps/web/public/media/` and set `campusMedia` to `{ kind: "video", src: "/media/campus.mp4", poster: academicBlock }`. Choose a poster and description that match the film. The slideshow and the film respect reduced motion. Playback stops outside the viewport or when the page is hidden.

### Academic block visualisation

The built-in image generation tool used [the original photo](../apps/web/public/images/academic-block.webp) from the institute brochure as the edit target. The [generated WebP](../apps/web/public/images/campuses/bengaluru-academic-green.webp) includes an AI disclosure in its alternative text. The visible caption identifies the building. The landscaping is illustrative.

#### Final prompt

> Use case: precise-object-edit
> Edit the attached photograph of RGIPT's Energy Institute, Bengaluru, for the panoramic homepage slideshow of its Career Development Cell. Preserve the original photographic perspective, building geometry, exactly five white columns with gold capitals, windows, stonework, roofline and existing RGIPT emblem. Keep the original facade lettering exactly as photographed, including “ENERGY INSTITUTE, BENGALURU” and “(A CENTRE OF RGIPT)”. Do not invent any text.
> Improve just the setting and light. Replace the bare soil and construction debris with natural, maintained green lawn and a few low, locally appropriate leafy shrubs. Remove the ladder, retain the existing approach and pavement, and add subtle green foliage framing the far left. Avoid concealing the building. Preserve the warm, low morning light from the left with natural shadows, a soft blue sky and a few delicate clouds. Realistic, restrained colour, with natural variation in the grass. Authentic architectural photography for an Indian institute, wide landscape 16:9 or wider. No new buildings, people, vehicles, fountains, titles, watermarks or graphic elements.
