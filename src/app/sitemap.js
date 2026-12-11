import { pool } from '@/lib/db';
import { normalizeSeoPage } from '@/lib/seoNormalize';
import { ALL_POSTS } from '@/lib/blogSummaries';
export const dynamic='force-dynamic';
export default async function sitemap(){
 let rows=[],blogs=[];try{rows=(await pool.query("SELECT * FROM seo_pages WHERE status='published'")).rows;blogs=(await pool.query("SELECT slug,updated_at FROM blog_posts WHERE status='published' AND published_at<=now()")).rows;}catch{}
 const fixed=['','/about','/contact','/services','/blog','/projects','/products','/services/web-development','/services/app-development','/services/software-development','/services/digital-marketing','/services/digital-marketing/seo','/services/digital-marketing/social-media-optimization','/services/digital-marketing/ads-management','/services/video-shoot-editing'];
 return [...fixed.map(path=>({url:'https://www.zentrixinfotech.com'+path})),...ALL_POSTS.map(p=>({url:'https://www.zentrixinfotech.com/blog/'+p.slug})),...blogs.map(p=>({url:'https://www.zentrixinfotech.com/blog/'+p.slug,lastModified:new Date(p.updated_at)})),...rows.map(normalizeSeoPage).filter(p=>p.metadata.includeInSitemap).map(p=>({url:'https://www.zentrixinfotech.com/'+p.slug,lastModified:p.updatedAt?new Date(p.updatedAt):undefined,priority:Number(p.metadata.sitemapPriority)}))];
}
