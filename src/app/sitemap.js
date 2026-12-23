import { pool } from '@/lib/db';
import { citySitemapLinks } from '@/lib/cities';
import { normalizeSeoPage } from '@/lib/seoNormalize';
import catalog from '@/lib/siteContentCatalog';
import { managedCollection } from '@/lib/managedContent';
export const dynamic='force-dynamic';
export default async function sitemap(){
 let rows=[],blogs=[];try{rows=(await pool.query("SELECT * FROM seo_pages WHERE status='published'")).rows;blogs=(await pool.query("SELECT slug,updated_at FROM blog_posts WHERE status='published' AND published_at<=now()")).rows;}catch{}
 const fixed=['','/about','/contact','/services','/blog','/projects','/products','/services/web-development','/services/app-development','/services/software-development','/services/digital-marketing','/services/digital-marketing/seo','/services/digital-marketing/social-media-optimization','/services/digital-marketing/ads-management','/services/video-shoot-editing'];
 const [products,projects]=await Promise.all([managedCollection('app/products/page','productsList'),managedCollection('lib/projectsData','projectRecords')]);
 const servicePaths=Object.keys(catalog).filter(section=>section.startsWith('lib/servicesData/')).map(section=>'/services/'+section.slice('lib/servicesData/'.length));
 const productPaths=products.filter(product=>product.id).map(product=>'/products/'+product.id);
 const projectPaths=projects.filter(project=>project.listed&&project.slug).map(project=>'/projects/'+project.slug);
 const cityLinks = await citySitemapLinks(rows);
 const uniqueFixed=[...new Set([...fixed,...servicePaths,...productPaths,...projectPaths])];
 return [...uniqueFixed.map(path=>({url:'https://www.zentrixinfotech.com'+path})),...cityLinks.map(page=>({url:'https://www.zentrixinfotech.com'+page.url,lastModified:page.lastModified})),...blogs.map(p=>({url:'https://www.zentrixinfotech.com/blog/'+p.slug,lastModified:new Date(p.updated_at)})),...rows.map(normalizeSeoPage).filter(p=>p.metadata.includeInSitemap).map(p=>({url:'https://www.zentrixinfotech.com/'+p.slug,lastModified:p.updatedAt?new Date(p.updatedAt):undefined,priority:Number(p.metadata.sitemapPriority)}))];
}
