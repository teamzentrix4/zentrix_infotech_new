import sanitizeHtml from 'sanitize-html';
import { pool } from '@/lib/db';
import { blogsData } from '@/lib/blogsData';

export function cleanBlog(body) {
  const text = (v, n) => String(v || '').trim().slice(0, n);
  const title = text(body.title, 200), slug = text(body.slug, 200).toLowerCase();
  const excerpt = text(body.excerpt, 1000);
  const content = sanitizeHtml(String(body.body_content || ''), {
    allowedTags: ['p','br','h2','h3','h4','strong','b','em','i','ul','ol','li','a','blockquote','img'],
    allowedAttributes: { a: ['href', 'title'], img: ['src', 'alt'] },
    allowedSchemes: ['http','https','mailto'],
    allowProtocolRelative: false
  });
  if (!title || !excerpt || !sanitizeHtml(content, { allowedTags: [], allowedAttributes: {} }).trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Title, valid slug, excerpt and body are required.');
  if (blogsData[slug] && !body.allowLegacySlug) throw new Error('Slug belongs to an existing article.');
  const canonical = text(body.canonical_url, 1000);
  if (canonical) { let url; try { url = new URL(canonical); } catch { throw new Error('Enter a valid canonical URL.'); } if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Enter a valid canonical URL.'); }
  let date = body.published_at || null;
  if (date && Number.isNaN(Date.parse(date))) throw new Error('Enter a valid publication date.');
  if (body.status === 'published' && !date) date = new Date().toISOString();
  return [title, slug, excerpt, content, text(body.featured_image, 2000) || null, text(body.category, 100), Array.isArray(body.tags) ? body.tags.map(v => text(v, 60)).filter(Boolean).slice(0, 30) : [], body.status === 'published' ? 'published' : 'draft', date, text(body.seo_title, 200), text(body.seo_description, 1000), canonical || null];
}

export async function publicPosts() {
  const { rows } = await pool.query("SELECT * FROM blog_posts WHERE status = 'published' AND published_at <= now() ORDER BY published_at DESC");
  return rows;
}
