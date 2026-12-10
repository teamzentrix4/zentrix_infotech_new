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

## Admin enquiries

The private `/admin` dashboard shows the latest 500 contact enquiries and lets you mark them as new, contacted, or closed. Counts and search apply to those loaded enquiries. The data is stored in the existing PostgreSQL database; the public website's blog and project content is not edited here.

1. Set `DATABASE_URL` in `.env` and run `npm run admin:setup` to create the enquiry and admin tables if they do not already exist. For all application tables and the existing sample seed data, run `npm run db:setup` instead.
2. Set `ADMIN_LOGIN_ID` in `.env` and the deployment environment. Run `npm run admin:credentials` locally and choose a strong password. Add the generated `ADMIN_PASSWORD_HASH` and `ADMIN_SESSION_SECRET` values to both environments. Never commit or share them. The terminal displays the password while typing.
3. Restart the server and open `/admin`. Use HTTPS in production. Sessions expire after eight hours, or 30 days when “Keep me signed in” is selected; changing the session secret invalidates them. The “Forgot password?” link opens an access-help email; there is no automated password reset.
