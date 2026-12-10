import { notFound } from 'next/navigation';
import { publishedSeo } from '@/lib/seoPages';
import { seoServices } from '@/lib/seoServices';
import { pool } from '@/lib/db';
import './seo-landing.css';
export const dynamic='force-dynamic';
const pathFrom = value => Array.isArray(value) ? value.join('/') : value;
async function find(slug){try{return await publishedSeo(pathFrom(slug));}catch{return null;}}
export async function generateMetadata({params}){const p=await find(params.slug);if(!p)return {};const d=p.data;return {title:d.metaTitle||p.title,description:d.metaDescription||d.subtitle,keywords:d.keywords,alternates:{canonical:d.canonical||'/'+p.slug},openGraph:{title:d.metaTitle||p.title,description:d.metaDescription||d.subtitle,...(d.ogImage?{images:[d.ogImage]}:{})}};}
export default async function SeoLanding({params}){
  const p=await find(params.slug);if(!p)notFound();const d=p.data;let related=[];if(d.related?.length){try{related=(await pool.query("SELECT slug,title FROM seo_pages WHERE status='published' AND slug=ANY($1::text[])",[d.related])).rows;}catch{}}
  return <main className="seo-landing">
    {d.schema&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(JSON.parse(d.schema)).replace(/</g,'\\u003c')}}/>}
    <header>{d.badge&&<span className="seo-badge">{d.badge}</span>}<h1>{p.title}</h1>{d.subtitle&&<p>{d.subtitle}</p>}{d.buttonText&&d.buttonLink&&<a className="seo-cta" href={d.buttonLink}>{d.buttonText} →</a>}{d.heroImage&&<img src={d.heroImage} alt=""/>}{d.stats?.length>0&&<div className="seo-stats">{d.stats.map((s,i)=><div key={i}><strong>{s.value}</strong><span>{s.label}</span></div>)}</div>}</header>
    {d.sections?.map((s,i)=><section key={i} className={s.layout==='highlight'?'seo-highlight':''}><h2>{s.heading}</h2>{s.callout&&<h3>{s.callout}</h3>}{s.body?.split(/\n\s*\n/).map((v,j)=><p key={j}>{v}</p>)}{s.bullets?.length>0&&<ul>{s.bullets.map((v,j)=><li key={j}>{v}</li>)}</ul>}</section>)}
    {d.faqs?.length>0&&<section><h2>Frequently asked questions</h2>{d.faqs.map((f,i)=><details key={i}><summary>{f.question}</summary><p>{f.answer}</p></details>)}</section>}
    {d.services?.length>0&&<section><h2>Our services</h2><div className="seo-link-grid">{seoServices.filter(s=>d.services.includes(s.slug)).map(s=><a href={s.href} key={s.slug}>{s.title} →</a>)}</div></section>}
    {(d.links?.length>0||related.length>0)&&<section><h2>Related links</h2><div className="seo-link-grid">{related.map(l=><a key={l.slug} href={'/'+l.slug}>{l.title} →</a>)}{d.links?.map((l,i)=><a key={i} href={l.url}>{l.title} →</a>)}</div></section>}
  </main>;
}
