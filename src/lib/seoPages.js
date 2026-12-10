import { pool } from '@/lib/db';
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
  const sections=list(data.sections,30).map(v=>({heading:str(v?.heading,200),layout:['standard','highlight'].includes(v?.layout)?v.layout:'standard',callout:str(v?.callout,200),body:str(v?.body,12000),bullets:list(v?.bullets,30).map(x=>str(x,500)).filter(Boolean)}));
  const faqs=list(data.faqs,30).map(v=>({question:str(v?.question,500),answer:str(v?.answer,5000)})).filter(v=>v.question || v.answer);
  const links=list(data.links,50).map(v=>({title:str(v?.title,200),url:safeUrl(v?.url)})).filter(v=>v.title && v.url);
  const clean = {slug,title,status:data.status==='published'?'published':'draft',metaTitle:str(data.metaTitle,200),metaDescription:str(data.metaDescription,1000),keywords:str(data.keywords,1000),canonical:safeUrl(data.canonical),ogImage:safeUrl(data.ogImage),badge:str(data.badge,200),subtitle:str(data.subtitle,3000),heroImage:safeUrl(data.heroImage),buttonText:str(data.buttonText,100),buttonLink:safeUrl(data.buttonLink),stats:list(data.stats,12).map(v=>({label:str(v?.label,100),value:str(v?.value,100)})).filter(v=>v.label || v.value),sections,faqs,services:list(data.services,30).map(v=>str(v,100)),related:list(data.related,30).map(v=>str(v,100)),links,schema:schemaText};
  return clean;
}
export async function publishedSeo(slug) {
  const {rows}=await pool.query("SELECT * FROM seo_pages WHERE slug=$1 AND status='published'",[slug]);
  return rows[0] || null;
}
