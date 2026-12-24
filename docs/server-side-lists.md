# Zentrix server-side lists

## Audit and API changes

Existing public and admin page routes remain in place. List requests use GET with search, sortBy, sortOrder, page and limit. For example, `/api/cities?search=delhi&sortBy=name&sortOrder=asc&page=1&limit=12`. Each response keeps its module's collection key and adds pagination with totalRecords, filteredRecords, page, totalPages and pageSize. The total is scoped to the eligible collection, including visibility rules. Empty searches with no matches return an empty collection on page 1. Oversized page numbers within the accepted range clamp to the final page.

| Endpoint | Scope and behavior |
| --- | --- |
| /api/cities (new) | Visible city cards, name, slug, description and region search, city and state filters. The initial page uses the same SQL on the server. |
| /api/blog | Published posts due for publication, category and date filters. Related posts use a limited server query. |
| /api/projects (new) | Listed CMS projects by position, title or category. PostgreSQL expands the saved JSON array or catalog default. The homepage, gallery, related projects and service carousel request bounded sets. Project details use slug lookup. |
| /api/admin/cities | All city cards with visibility filter and city or state matching. |
| /api/admin/blog and /api/admin/blog/[id] | Post summaries with status, category and dates. Load full editor content by ID. |
| /api/admin/seo-pages | Title and slug search, status, city and date filters. Published link options support exclusions and selected slugs. |
| /api/admin/leads | Search enquiries, combine status, service, source, city and dates. Contacts mode selects the newest row for each case-insensitive email and projects contact fields. |
| /api/admin/employees | Account summaries, department, permission, active status and dates. |
| /api/admin/audit | Monthly employee aggregates and separate paginated employee activity. |
| /api/admin/sitemap | Search and page the merged URL inventory by tab with summary counts. |
| /api/admin/site-content | Catalog and saved overrides joined in SQL for paged previews. Section and field identify editor detail. GET and PATCH now enforce the dashboard's owner-only access rule. Previously these handlers accepted any signed-in admin. |

The shared query builder binds request values, escapes literal wildcard characters for ILIKE, allowlists order expressions, and uses a stable tie-breaker. Page sizes from 1 through 100 accommodate existing layout sizes and the 10, 20, 50 and 100 choices. Supported ordering depends on available columns. City creation order uses ID. No price or subcategory controls were identified for these collections.

The shared hook debounces search by 350 ms, aborts superseded requests, guards against late responses and resets the page on query changes. Refreshing after an edit keeps the page when valid. Public lists and dedicated admin lists use URL state. Shared dashboard panels retain local state to avoid mixing sections and exposing contact searches in URLs. Dynamic lists use private no-store responses. Project detail lookup uses request-level memoization. Static navigation, editor arrays, option lists, unrelated display transformations and server-only sitemap generation remain separate from paged lists. No stylesheets changed.

## Database setup

Applied on the configured PostgreSQL database using `node scripts/setup-db.mjs --list-indexes`. Run the same command for each additional environment with permission to install pg_trgm. The script uses IF NOT EXISTS. Plan for index creation time on large production tables.

| Table | Index |
| --- | --- |
| seo_pages | `seo_list_search_idx` |
| seo_pages | `seo_list_updated_idx` |
| seo_pages | `seo_list_title_idx` |
| blog_posts | `blog_list_search_idx` |
| blog_posts | `blog_list_updated_idx` |
| blog_posts | `blog_list_category_idx` |
| leads | `lead_list_search_idx` |
| leads | `lead_list_created_idx` |
| leads | `contact_email_idx` |
| lead_status | `lead_list_status_idx` |
| city_cards | `city_list_name_idx` |
| city_cards | `city_list_visible_idx` |
| admin_users | `employee_list_created_idx` |
| admin_activity | `audit_month_idx` |

## Verification

- Passed `node scripts/tests/server-lists.cjs` with PostgreSQL in a read-only transaction. Covers combined query conditions, escaped wildcards, validation, page boundaries, contact deduplication, project lookups, admin handlers and simulated permission checks.
- Passed `npm run build` with 72 generated pages.
- Passed `node scripts/tests/list-browser.cjs` against a local production build. Checked public API bounds and oversized limits, city search and URL updates, a single search request for typing delhi, and blog and project rendering.
- Passed `node scripts/tests/admin-lists.cjs` in headless Chrome with isolated sample responses. Verified rendering and page 2 requests for cities, blog, SEO, employees, audit, sitemap, site content, leads and contacts.
- Passed `git diff --check`.

The admin browser checks used fixtures. Live sign-in, record mutations, visual regression across devices, large-scale performance and production deployment were outside these checks.

## Changed files

- `db/list-indexes.sql`
- `docs/server-side-lists.md`
- `scripts/content/compile.cjs`
- `scripts/setup-db.mjs`
- `scripts/tests/admin-lists.cjs`
- `scripts/tests/list-browser.cjs`
- `scripts/tests/server-lists.cjs`
- `src/app/api/admin/audit/route.js`
- `src/app/api/admin/blog/[id]/route.js`
- `src/app/api/admin/blog/route.js`
- `src/app/api/admin/cities/route.js`
- `src/app/api/admin/employees/route.js`
- `src/app/api/admin/leads/route.js`
- `src/app/api/admin/seo-pages/route.js`
- `src/app/api/admin/site-content/route.js`
- `src/app/api/admin/sitemap/route.js`
- `src/app/api/blog/route.js`
- `src/app/api/cities/route.js`
- `src/app/api/projects/route.js`
- `src/app/blog/[slug]/page.js`
- `src/app/blog/page.js`
- `src/app/cities/CityDirectory.js`
- `src/app/cities/page.jsx`
- `src/app/projects/[slug]/layout.js`
- `src/app/projects/[slug]/page.js`
- `src/app/projects/page.js`
- `src/components/PortfolioSection.js`
- `src/components/admin/AdminPanel.js`
- `src/components/admin/AdminSection.js`
- `src/components/admin/AuditDashboard.js`
- `src/components/admin/ManageBlog.js`
- `src/components/admin/ManageCities.js`
- `src/components/admin/ManageEmployees.js`
- `src/components/admin/ManageSeo.js`
- `src/components/admin/ManageSiteContent.js`
- `src/components/admin/ManageSitemap.js`
- `src/components/blog/BlogDetailTemplate.js`
- `src/components/data/ListPagination.js`
- `src/components/projects/ProjectDetailTemplate.js`
- `src/components/services/WebDevelopmentProjectsCarousel.js`
- `src/hooks/useServerList.js`
- `src/lib/blogStore.js`
- `src/lib/listModules.js`
- `src/lib/listQuery.js`
- `src/lib/managedContent.js`
- `src/lib/projectLists.js`
- `src/lib/siteContentLabels.js`
- `src/lib/siteContentStore.js`
