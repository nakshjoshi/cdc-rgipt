# Career Development Cell · RGIPT

The CDC serves all RGIPT campuses from Bengaluru. The read-only Next.js site has a welcome page and four dedicated pages for recruitment, placement results, student services and the team. It uses TypeScript, React, Lucide icons, local DM Sans files and plain CSS. The current data lives in the project. No database, account, external font service or API key is needed to run it.

## CMS preview through Phase 4

The private editor, approval worker, S3-compatible storage, independent withdrawal control and read-only preview run separately from this site. Follow the [local CMS guide](project-context/implementation.md) to start them and run the integration checks. The [project archive](project-context/README.md) contains the agreed requirements and implementation roadmap.

## Run

Use a current Node.js 22 LTS patch release or newer with npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To select another port, run `npm run dev -w @cdc/web -- --port 3127`.

## Verify and serve a production build

```sh
npm test
npm run typecheck
npm run build
npm start
```

Next.js prerenders all public routes at build time. Changing the production content requires another build and deployment. The development server refreshes local changes automatically.

With Chrome installed and the web server running, use `node --test tests/homepage.mjs` to check navigation, old bookmarks, mobile layouts, shared contacts and both directories. Set `CDC_WEB_URL` to test a different server.

## Public navigation

The [route and content guide](CDC-PLAN.md#public-routes-and-ownership) records where each section belongs. About and Contact jump to sections of Home. The other links open dedicated URLs. The common layout keeps the theme control and sticky navigation available throughout.

## Appearance

The site follows the device theme until a visitor chooses a mode. On desktop, the sun or moon beside **Contact us** switches themes. In the compact menu, **Dark mode** appears below the navigation links. The browser saves the choice locally under `rgipt-cdc-theme`. If storage is blocked, the choice lasts for the current page.

The [initial theme script](apps/web/app/theme.ts) runs before the first paint. The [switch](apps/web/components/theme-toggle.tsx) keeps open tabs in sync. Use the colour variables in [globals.css](apps/web/app/globals.css) for new sections and check both themes on phone and desktop.

## Where to work

| Path | Purpose |
| --- | --- |
| [apps/web/content/campus.ts](apps/web/content/campus.ts) | Institute links, gallery captions, hiring steps, staff, notices, navigation and Jais internship contacts |
| [apps/web/content/coordinators.ts](apps/web/content/coordinators.ts) | Bengaluru roster, department and branch labels, approved phone numbers, institute addresses and optional photos |
| [apps/web/content/placements.ts](apps/web/content/placements.ts) | Dated RGIPT reports, denominators, field totals, published compensation summaries and PDF links |
| [apps/web/content/highlights.ts](apps/web/content/highlights.ts) | Class of 2027 placement and internship announcements, captions and alternative text |
| [apps/web/app](apps/web/app) | Shared layout, welcome page and individual route folders |
| [apps/web/content/about.ts](apps/web/content/about.ts) | CDC introduction, Chairperson’s draft, recruitment strengths and campus facilities |
| [apps/web/content/past-recruiters.ts](apps/web/content/past-recruiters.ts) | Ordered employer directory and featured recruiters |
| [apps/web/content/hiring.ts](apps/web/content/hiring.ts) | Shared recruitment email template |
| [apps/web/components](apps/web/components) | Navigation, galleries, placement explorer, directory, office contact routes and copy controls |
| [apps/web/app/globals.css](apps/web/app/globals.css) | Design tokens, layout, keyboard focus, responsive rules and reduced motion |
| [apps/web/app/directory.css](apps/web/app/directory.css) | Staff, student coordinator and internship directory layouts |
| [apps/web/public/images](apps/web/public/images) | Campus images, staff, emblem, student portraits and placement posters with thumbnails |
| [tests/content.test.mjs](tests/content.test.mjs) | Checks for placement totals, mailboxes, branch names and local media using the Node.js test runner |
| [CDC-PLAN.md](CDC-PLAN.md) | Editorial backlog, source references, approval checks and future CMS boundary |

## Before publishing

- Confirm the active academic year, staff and photo permissions with the CDC office. Replace pending data as described in the plan.
- Run the production build. On desktop and phone, follow both main actions, operate the photo controls, test the coordinator search and filters, inspect student resources and open the campus map.
- Use the keyboard to open and close the mobile menu, follow each anchor and return to the top. Check that each heading clears the sticky header.
- Check document links and the draft recruitment email with an email client. No message is sent by the website.
- Only include contact details and media cleared for public use. Keep the source workbook, personal email addresses, applications, private notices and credentials outside this public workspace.
