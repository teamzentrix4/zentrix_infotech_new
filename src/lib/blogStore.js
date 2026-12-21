import sanitizeHtml from 'sanitize-html';
import { pool } from '@/lib/db';
import { BLOG_HTML_OPTIONS } from '@/lib/blogLegacy.mjs';

export function cleanBlog(body) {
  const text = (v, n) => String(v || '').trim().slice(0, n);
  const title = text(body.title, 200), slug = text(body.slug, 200).toLowerCase();
  const excerpt = text(body.excerpt, 1000);
  const content = sanitizeHtml(String(body.body_content || ''), BLOG_HTML_OPTIONS);
  if (!title || !excerpt || !sanitizeHtml(content, { allowedTags: [], allowedAttributes: {} }).trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Title, valid slug, excerpt and body are required.');
  const canonical = text(body.canonical_url, 1000);
  if (canonical) { let url; try { url = new URL(canonical); } catch { throw new Error('Enter a valid canonical URL.'); } if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Enter a valid canonical URL.'); }
  let date = body.published_at || null;
  if (date && Number.isNaN(Date.parse(date))) throw new Error('Enter a valid publication date.');
  if (body.status === 'published' && !date) date = new Date().toISOString();
  return [title, slug, excerpt, content, text(body.featured_image, 2000) || null, text(body.category, 100), Array.isArray(body.tags) ? body.tags.map(v => text(v, 60)).filter(Boolean).slice(0, 30) : [], body.status === 'published' ? 'published' : 'draft', date, text(body.seo_title, 200), text(body.seo_description, 1000), canonical || null];
}

const g = globalThis;
const POSTS_CACHE_TTL_MS = 60_000;
const POSTS_STALE_TTL_MS = 300_000;

export function invalidatePublicPostsCache() {
  g.__publicPostsCache = null;
}

async function fetchPublicPostsFromDb() {
  if (g.__publicPostsInflight) return g.__publicPostsInflight;
  g.__publicPostsInflight = pool
    .query(
      "SELECT slug, title, excerpt, featured_image, category, published_at FROM blog_posts WHERE status = 'published' AND published_at <= now() ORDER BY published_at DESC"
    )
    .then(({ rows }) => {
      g.__publicPostsCache = { rows, fetchedAt: Date.now() };
      return rows;
    })
    .finally(() => {
      g.__publicPostsInflight = null;
    });
  return g.__publicPostsInflight;
}

export async function publicPosts() {
  const cached = g.__publicPostsCache;
  if (cached) {
    const age = Date.now() - cached.fetchedAt;
    if (age < POSTS_CACHE_TTL_MS) return cached.rows;
    if (age < POSTS_STALE_TTL_MS) {
      fetchPublicPostsFromDb().catch(() => {});
      return cached.rows;
    }
  }
  return fetchPublicPostsFromDb();
}
