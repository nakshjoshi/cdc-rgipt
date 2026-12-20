# Career Development Cell · RGIPT

The CDC serves all RGIPT campuses from Bengaluru. The public website is a read-only, vertically scrolling Next.js page. It uses TypeScript, React, Lucide icons, local DM Sans files and plain CSS. The current data lives in the project. No database, account, external font service or API key is needed to run it.

## Run

Use Node.js 22 or newer and npm. From the repository root, run

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). To select another port, run `npm run dev -w @cdc/web -- --port 3127`.

## Verify and serve a production build

```sh
npm run typecheck
npm run build
npm start
```

The homepage is prerendered at build time. Changing the production content requires another build and deployment. The development server refreshes local changes automatically.

## Where to work

| Path | Purpose |
| --- | --- |
| [apps/web/content/campus.ts](apps/web/content/campus.ts) | Institute links, gallery captions, hiring steps, staff, notices, Bengaluru placement report and Jais internship contacts |
| [apps/web/content/coordinators.ts](apps/web/content/coordinators.ts) | Bengaluru student coordinator names, department and branch codes, institute email addresses and optional portraits |
| [apps/web/app/page.tsx](apps/web/app/page.tsx) | Homepage sections, email template and public resource links |
| [apps/web/components](apps/web/components) | Header, campus gallery, portraits and searchable coordinator directory |
| [apps/web/app/globals.css](apps/web/app/globals.css) | Design tokens, layout, keyboard focus, responsive rules and reduced motion |
| [apps/web/app/directory.css](apps/web/app/directory.css) | Staff, student coordinator and internship directory layouts |
| [apps/web/public/images](apps/web/public/images) | Optimised campus photos, staff portraits and emblem |
| [CDC-PLAN.md](CDC-PLAN.md) | Editorial backlog, source references, approval checks and future CMS boundary |

## Before publishing

- Confirm the active academic year, staff and photo permissions with the CDC office. Replace pending data as described in the plan.
- Run the production build. On desktop and phone, follow both main actions, operate the photo controls, test the coordinator search and filters, inspect student resources and open the campus map.
- Use the keyboard to open and close the mobile menu, follow each anchor and return to the top. Check that each heading clears the sticky header.
- Check document links and the draft recruitment email with an email client. No message is sent by the website.
- Keep student applications, personal phone numbers, private notices and credentials outside this public workspace.
