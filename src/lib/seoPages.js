import { pool } from '@/lib/db';
import sanitizeHtml from 'sanitize-html';
import { normalizeSeoPage } from '@/lib/seoNormalize';
const reserved = new Set(['admin','api','about','blog','contact','services','products','projects','privacy-policy','cookie-policy','terms','terms-and-conditions','refund-policy','cancellation-and-refund','favicon.ico','robots.txt','sitemap.xml','_next']);
const str = (value, max=500) => typeof value === 'string' ? value.trim().slice(0,max) : '';
const list = (value, max=50) => Array.isArray(value) ? value.slice(0,max) : [];
function safeUrl(value) {
  const url = str(value, 2000);
  if (!url) return '';
  if (/^\/(?![\/\\])/.test(url) && !/[\u0000-\u001f]/.test(url)) return url;
  try { const parsed = new URL(url); if (['https:', 'http:'].includes(parsed.protocol)) return parsed.href; } catch {}
  throw new Error('Use a valid http(s) URL or an internal path.');
}
export function validateSeo(input) {
  const data = input && typeof input === 'object' ? input : {};
  const slug = str(data.slug, 240).toLowerCase().replace(/^\/+|\/+$/g,''), title = str(data.title, 200);
  const firstSegment=slug.split('/')[0];
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(slug) || reserved.has(firstSegment)) throw new Error('Enter an available URL path that does not conflict with an existing page.');
  if (!title) throw new Error('H1 page title is required.');
  const schemaText = str(data.schema, 30000);
  if (schemaText) { let schema; try { schema=JSON.parse(schemaText); } catch { throw new Error('Schema must be valid JSON.'); } if (!schema || typeof schema !== 'object') throw new Error('Schema must be a JSON object or array.'); }
  const richOptions={allowedTags:['p','br','h2','h3','h4','strong','b','em','i','u','s','strike','code','pre','ul','ol','li','a','blockquote','img','table','thead','tbody','tr','th','td'],allowedAttributes:{a:['href','title'],img:['src','alt']},allowedSchemes:['http','https','mailto'],allowProtocolRelative:false};
  const sections=list(data.sections || data.contentSections,30).map((v,i)=>({heading:str(v?.heading,200),headingTag:['h2','h3','h4'].includes(v?.headingTag)?v.headingTag:'h2',layout:['standard','highlight','image-left','image-right','image-full'].includes(v?.layout)?v.layout:'standard',callout:str(v?.callout,200),body:str(v?.body,12000),bodyHtml:sanitizeHtml(str(v?.bodyHtml,30000),richOptions),imageUrl:safeUrl(v?.imageUrl),imageAlt:str(v?.imageAlt,300),displayOrder:Number.isFinite(Number(v?.displayOrder))?Number(v.displayOrder):i,bullets:list(v?.bullets,30).map(x=>str(x,500)).filter(Boolean)}));
  const faqs=list(data.faqs,30).map((v,i)=>({question:str(v?.question,500),answer:str(v?.answer,5000),answerHtml:sanitizeHtml(str(v?.answerHtml,30000),richOptions),displayOrder:Number.isFinite(Number(v?.displayOrder))?Number(v.displayOrder):i})).filter(v=>v.question || v.answer);
  const links=list(data.links,50).map(v=>({title:str(v?.title,200),url:safeUrl(v?.url)})).filter(v=>v.title && v.url);
  const normalized=normalizeSeoPage(data), meta=normalized.metadata, hero=normalized.hero;
  const heroImage=safeUrl(data.heroImage || hero.imageUrl);
  const canonical=safeUrl(meta.canonicalUrl);if(canonical&&!/^https?:\/\//i.test(canonical))throw new Error('Canonical URL must be absolute.');
  const priority=Number(meta.sitemapPriority);if(!Number.isFinite(priority)||priority<0||priority>1)throw new Error('Sitemap priority must be between 0 and 1.');
  const clean = {slug,title,status:data.status==='published'?'published':'draft',pageTitle:str(data.pageTitle||title,200),shortDescription:str(data.shortDescription,1000),metaTitle:str(data.metaTitle,200),metaDescription:str(data.metaDescription,1000),keywords:str(data.keywords,1000),canonical:safeUrl(data.canonical),ogImage:safeUrl(data.ogImage),badge:str(data.badge,200),subtitle:str(data.subtitle,3000),heroImage,buttonText:str(data.buttonText,100),buttonLink:safeUrl(data.buttonLink),stats:list(data.stats,12).map(v=>({label:str(v?.label,100),value:str(v?.value,100)})).filter(v=>v.label || v.value),sections,faqs,services:[...new Set(list(data.services,30).map(v=>str(v,100)))],related:[...new Set(list(data.related,30).map(v=>str(v,240)))],links,schema:schemaText,metadata:{...meta,canonicalUrl:canonical,sitemapPriority:priority,openGraphImageUrl:safeUrl(meta.openGraphImageUrl),twitterImageUrl:safeUrl(meta.twitterImageUrl),featuredImageUrl:safeUrl(meta.featuredImageUrl)},hero:{...hero,imageUrl:heroImage,backgroundColor:/^#[0-9a-f]{6}$/i.test(hero.backgroundColor||'')?hero.backgroundColor:'#ffffff',primaryButtonLink:safeUrl(hero.primaryButtonLink),secondaryButtonLink:safeUrl(hero.secondaryButtonLink)},pageSections:normalized.pageSections};
  if(clean.status==='published'&&(!clean.metadata.metaTitle||!clean.metadata.metaDescription||!clean.hero.h1||!sections.some(s=>s.heading&&(s.body.trim()||sanitizeHtml(s.bodyHtml,{allowedTags:[],allowedAttributes:{}}).trim()))))throw new Error('Publish requires a meta title, meta description, H1 and a content section.');
  if(clean.status==='published'&&faqs.some(f=>!f.question||!f.answer))throw new Error('Complete or remove each FAQ before publishing.');
  return clean;
}
export async function publishedSeo(slug) {
  const {rows}=await pool.query("SELECT * FROM seo_pages WHERE slug=$1 AND status='published'",[slug]);
  return rows[0] || null;
}
