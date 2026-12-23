import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import JSON5 from 'next/dist/compiled/json5/index.js';
import sanitizeHtml from 'sanitize-html';
import pg from 'pg';
import { BLOG_HTML_OPTIONS, legacyBody } from '../src/lib/blogLegacy.mjs';

const args = process.argv.slice(2).filter(arg => arg !== '--dry-run');
if (args.length > 1) throw new Error('Usage: npm run db:migrate-blogs -- [source-repo] [--dry-run]');
const source=await fs.readFile(new URL('../src/lib/blogsData.js',import.meta.url));
const {blogsData}=await import('data:text/javascript;base64,'+source.toString('base64'));
const posts=Object.values(blogsData);
const legacyFile = args.length ? path.resolve(args[0], 'src/data/blogs.js') : new URL('../../kmjnhbgvzen/src/data/blogs.js', import.meta.url);
const legacySource = await fs.readFile(legacyFile, 'utf8').catch(error => {
  if (error.code === 'ENOENT' && !args.length) return null;
  throw error;
});
if (legacySource !== null) {
  // Read the legacy data array without executing the old app's JavaScript.
  const match = legacySource.match(/export\s+const\s+blogs\s*=\s*(\[[\s\S]*\])\s*;?\s*$/);
  if (!match) throw new Error('Cannot locate the legacy blogs array.');
  const legacy = JSON5.parse(match[1]);
  const known = new Set(posts.map(post => post.slug));
  for (const blog of legacy) {
    if (known.has(blog.slug)) continue;
    const sections = (blog.fullContent?.sections || []).map((section, index) => ({
      ...section, id: section.id || 'section-' + (index + 1),
      content: section.content.map(item => ['paragraph', 'callout'].includes(item.type)
        ? { ...item, text: sanitizeHtml(item.text || '', BLOG_HTML_OPTIONS) } : item)
    }));
    posts.push({
      id: blog.id, slug: blog.slug, title: blog.title, subtitle: blog.subtitle,
      category: blog.category, author: blog.author, readTime: blog.readTime,
      rawDate: blog.date, description: blog.metaTags?.description || blog.content,
      cover: blog.image, introduction: blog.fullContent?.introduction || blog.content,
      sections, faqs: blog.fullContent?.faqs || [],
      tags: (blog.metaTags?.keywords || '').split(',').map(tag => tag.trim()).filter(Boolean)
    });
    known.add(blog.slug);
    console.log('Added legacy blog to import:', blog.slug);
  }
}
const payload = posts.map(post => {
  const body = legacyBody(post);
  if (!post.slug || !body || !post.rawDate || Number.isNaN(Date.parse(post.rawDate))) throw new Error('Invalid source data for ' + post.slug);
  return { post, body };
});
console.log('Found', posts.length, 'blogs.');
if (process.argv.includes('--dry-run')) process.exit(0);
if(!process.env.DATABASE_URL)throw new Error('DATABASE_URL is required.');
const client=new pg.Client({connectionString:process.env.DATABASE_URL.replace(/([?&]sslmode=)require(?=&|$)/, '$1verify-full')});
try{
 await client.connect();
 await client.query('BEGIN');
 await client.query('ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS legacy_data JSONB');
 await client.query('ALTER TABLE blog_posts ADD COLUMN IF NOT EXISTS legacy_body TEXT');
 const existing=await client.query('SELECT slug,legacy_data IS NOT NULL AS migrated FROM blog_posts WHERE slug=ANY($1::text[])',[posts.map(p=>p.slug)]);
 const conflicts=existing.rows.filter(row=>!row.migrated);
 if(conflicts.length)throw new Error('Migration stopped: existing database posts share these slugs: '+conflicts.map(p=>p.slug).join(', '));
 let inserted=0;
 const present = new Set(existing.rows.map(row => row.slug));
 for(const {post,body} of payload){
   if (present.has(post.slug)) continue;
   const result=await client.query("INSERT INTO blog_posts (title,slug,excerpt,body_content,featured_image,category,tags,status,published_at,seo_title,seo_description,legacy_data,legacy_body) VALUES ($1,$2,$3,$4,$5,$6,$7,'published',$8,$9,$10,$11,$4) ON CONFLICT (slug) DO NOTHING",[post.title,post.slug,post.description,body,post.cover,post.category||'',post.tags||[],post.rawDate,post.title,post.description,JSON.stringify(post)]);
   inserted+=result.rowCount;
 }
 const count=await client.query('SELECT count(*)::int AS count FROM blog_posts WHERE slug=ANY($1::text[]) AND legacy_data IS NOT NULL',[posts.map(p=>p.slug)]);
 if(count.rows[0].count!==posts.length)throw new Error('Migration verification failed; transaction rolled back.');
 await client.query('COMMIT');
 console.log('Blog migration complete:',inserted,'inserted;',count.rows[0].count,'legacy posts verified.');
}catch(error){await client.query('ROLLBACK').catch(()=>{});console.error('Blog migration failed:',error.message);process.exitCode=1;}
finally{await client.end().catch(()=>{});}
