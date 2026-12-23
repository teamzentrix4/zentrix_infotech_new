# Agency website (Next.js + PostgreSQL)

Single-folder Next.js 14 (App Router) + Tailwind + PostgreSQL (`pg`).

## Run
1. `npm install`
2. Create a database: `createdb agency` (or any name)
3. Edit `.env` → set `DATABASE_URL`
4. `npm run db:setup`   (creates tables + sample data)
5. `npm run dev`  → http://localhost:3000

## Customize
- Brand, nav, services, FAQs: `lib/site.js`
- Projects, blog posts, testimonials: tables `projects`, `posts`, `testimonials`
- Contact form submissions: table `leads` (`SELECT * FROM leads ORDER BY created_at DESC;`)
- Colors: `tailwind.config.js`

## Production
`npm run build && npm start`

## City directory

For an existing database run `npm run db:setup-cities` once. Fresh installations include this step in `npm run db:setup`. Repeating setup keeps your changes.

Open **Manage Cities** at `/admin/cities` to add a card, upload a landscape image, edit the URL slug and description, or hide or remove a card. Employees need the **Manage cities** permission. The public directory at `/cities` displays two lines of each description.

Cards link to `/cities/<slug>`. A dedicated route or published SEO page at that address takes precedence. Otherwise a visible card provides a simple detail page. Hiding or deleting the card leaves any separate page intact.

## Import legacy website data

Use a terminal in `zentrix_infotech_new`. Check for a shell override of `DATABASE_URL` before running imports. An existing shell value takes precedence over `.env`. Run `npm run db:setup` once for a fresh database. It includes sample website data.

The SEO import reads the three legacy route groups under `../kmjnhbgvzen/src/app`. The blog import keeps the local converted posts and adds any missing slugs from `../kmjnhbgvzen/src/data/blogs.js`. Both commands preserve existing rows by slug. An optional path after `--` selects a different source checkout.

```powershell
npm run db:migrate-seo -- --dry-run
npm run db:migrate-blogs -- --dry-run
npm run db:migrate-seo
npm run db:migrate-blogs
```

The old contact, popup, landing, query and support forms sent submissions by email. Export the relevant original FormSubmit messages as MBOX or EML outside the repository. Use Python 3.10+ and Node to preview the file and compare the counts with the mailbox before importing.

```powershell
npm run db:migrate-leads -- --dry-run "C:\Exports\FormSubmit.mbox"
npm run db:migrate-leads -- "C:\Exports\FormSubmit.mbox"
```

The reader filters by FormSubmit sender and legacy subject, then checks the name, email and timestamp. It skips unrelated mail and reports incomplete submissions separately. Exact duplicates, including the original timestamp, are skipped on insert. Imported leads start as new. The dashboard counts all leads and the Leads view lists the latest 500.

## Admin login

1. Set `DATABASE_URL` in `.env` and run `npm run admin:setup` to create the enquiry and admin tables if they do not already exist. For all application tables and the existing sample seed data, run `npm run db:setup` instead.
2. Set `ADMIN_LOGIN_ID` in `.env` and the deployment environment. Run `npm run admin:credentials` locally and choose a strong password. Add the generated `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` values to both environments. Never commit or share them. The terminal displays the password while typing.
3. Restart the server and open `/admin`. Use HTTPS in production. Sessions expire after eight hours, or 30 days when “Keep me signed in” is selected; changing the session secret invalidates them. The “Forgot password?” link opens an access-help email; there is no automated password reset.
