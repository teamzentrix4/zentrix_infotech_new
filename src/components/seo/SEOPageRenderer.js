'use client';
import Link from 'next/link';
import sanitizeHtml from 'sanitize-html';
import { normalizeSeoPage } from '@/lib/seoNormalize';
import { isSeoTemplateLabel } from '@/lib/seoTemplateLabels';
import { seoServices } from '@/lib/seoServices';
import ServiceExploreCarousel from '@/components/services/ServiceExploreCarousel';
import ContactForm from '@/components/ContactForm';
import ClientLogosMarquee from '@/components/ClientLogosMarquee';
import './seo-page.css';

function safeHref(value) {
  if (typeof value !== 'string' || /[\u0000-\u001f]/.test(value)) return '';
  if (/^\/(?![\/\\])/.test(value)) return value;
  try { const url=new URL(value); return ['http:','https:'].includes(url.protocol)?url.href:''; } catch { return ''; }
}
function isLightColor(value) {
  const match=/^#([0-9a-f]{6})$/i.exec(value||'');
  if(!match)return false;
  const color=parseInt(match[1],16),r=(color>>16)&255,g=(color>>8)&255,b=color&255;
  return (r*299+g*587+b*114)/1000>155;
}
export default function SEOPageRenderer({ page, relatedPages=[] }) {
  const p=normalizeSeoPage(page), h=p.hero;
  const lightHero=!h.imageUrl&&isLightColor(h.backgroundColor);
  const faqs=p.faqs.filter(f=>f.question?.trim()&&f.answer?.trim());
  let custom=null;try{custom=p.schemaJson?JSON.parse(p.schemaJson):null;}catch{}
  const customList=Array.isArray(custom)?custom:custom?[custom]:[];
  const hasFaq=customList.some(x=>x?.['@type']==='FAQPage'||(Array.isArray(x?.['@graph'])&&x['@graph'].some(y=>y?.['@type']==='FAQPage')));
  const faqSchema=faqs.length&&!hasFaq?{'@context':'https://schema.org','@type':'FAQPage',mainEntity:faqs.map(f=>({'@type':'Question',name:f.question,acceptedAnswer:{'@type':'Answer',text:f.answer}}))}:null;
  const baseUrl='https://www.zentrixinfotech.com';
  const autoSchema=[{'@context':'https://schema.org','@type':'WebPage',name:p.pageTitle,url:baseUrl+'/'+p.slug,description:p.metadata.metaDescription||p.shortDescription},{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:baseUrl+'/'},{'@type':'ListItem',position:2,name:p.pageTitle,item:baseUrl+'/'+p.slug}]}];
  const schemas=[...customList,...autoSchema.filter(a=>!customList.some(x=>x?.['@type']===a['@type'])),...(faqSchema?[faqSchema]:[])];
  const consultationHref=safeHref(h.primaryButtonLink)||'/contact';
  const heroStyle=h.imageUrl
    ? { backgroundColor:h.backgroundColor, backgroundImage:'url("' + h.imageUrl.replace(/"/g, '\\"') + '")' }
    : { backgroundColor:h.backgroundColor };
  return <div className="seo-page">
    {schemas.length>0&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schemas.length===1?schemas[0]:schemas).replace(/</g,'\\u003c')}}/>}
    <nav className="seo-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span aria-hidden="true"> / </span><span>{p.pageTitle}</span></nav>
    <div className={'seo-hero'+(lightHero?' seo-hero-light':'')} style={heroStyle} data-hero-image={h.imageUrl||undefined}>
      {h.imageUrl&&<><img className="seo-hero-background" src={h.imageUrl} alt="" aria-hidden="true" style={{position:'absolute',inset:0,zIndex:0,width:'100%',height:'100%',objectFit:'cover',objectPosition:'center'}} onError={e=>{e.currentTarget.style.display='none';if(isLightColor(h.backgroundColor))e.currentTarget.closest('.seo-hero')?.classList.add('seo-hero-light');}}/><span className="seo-hero-overlay" aria-hidden="true" style={{position:'absolute',inset:0,zIndex:1}}/></>}
    <header className="seo-introduction seo-introduction-custom">
      {h.badge&&<span className="seo-intro-badge">{h.badge}</span>}
      <h1>{h.h1}</h1>
      {h.subtitle&&<p>{h.subtitle}</p>}
      {h.description&&<p>{h.description}</p>}
      <div className="seo-intro-actions">
        <Link href={consultationHref}>Get a Consultation <span aria-hidden="true">→</span></Link>
      </div>
    </header>
    </div>
    <ClientLogosMarquee/>
    <div className="seo-content-grid"><div className="seo-content">{p.contentSections.map((s,i)=>{const heading=isSeoTemplateLabel(s.heading)?'':s.heading;
      const callout=isSeoTemplateLabel(s.callout)?'':s.callout;
      if(!heading&&!callout&&!s.bodyHtml?.trim()&&!s.body?.trim()&&!s.imageUrl&&!s.bullets?.some(Boolean))return null;
      const Heading=s.headingTag;const html=s.bodyHtml?sanitizeHtml(s.bodyHtml,{allowedTags:['p','br','h2','h3','h4','strong','b','em','i','u','s','strike','code','pre','ul','ol','li','a','blockquote','img','table','thead','tbody','tr','th','td'],allowedAttributes:{a:['href','title'],img:['src','alt']},allowedSchemes:['http','https','mailto'],allowProtocolRelative:false}):'';
      const body=html?<div className="seo-rich-content" dangerouslySetInnerHTML={{__html:html}}/>:s.body?.split(/\n\s*\n/).map((v,j)=><p key={j}>{v}</p>);
      const extra=<>{s.imageUrl&&<img src={s.imageUrl} alt={s.imageAlt||''}/>} {s.bullets?.length>0&&<ul>{s.bullets.filter(Boolean).map((v,j)=><li key={j}>{v}</li>)}</ul>}</>;
      const highlighted = s.layoutType === 'highlight';
      const content = <>
        {heading && <Heading>{heading}</Heading>}
        {callout && callout.trim() !== heading?.trim() && <h3>{callout}</h3>}
        {body}
        {extra}
      </>;
      return <section key={i} className={highlighted ? 'seo-content-highlight' : ''}>
        {highlighted ? <div className="seo-highlight-box">{content}</div> : content}
      </section>;
    })}
    {faqs.length>0&&<section className="seo-related seo-article-faq"><h2>Frequently Asked Questions</h2>{faqs.map((f,i)=><details key={i}><summary>{f.question}</summary>{f.answerHtml?<div className="seo-rich-content" dangerouslySetInnerHTML={{__html:sanitizeHtml(f.answerHtml,{allowedTags:['p','br','h2','h3','h4','strong','b','em','i','u','s','strike','code','pre','ul','ol','li','a','blockquote','img','table','thead','tbody','tr','th','td'],allowedAttributes:{a:['href','title'],img:['src','alt']},allowedSchemes:['http','https','mailto'],allowProtocolRelative:false})}}/>:<p>{f.answer}</p>}</details>)}</section>}
    </div><aside className="seo-form-card"><h2>Get a Free Consultation</h2><p>Tell us about your project and our team will get in touch.</p><ContactForm seoPage={{id:p.id,title:p.pageTitle,slug:p.slug}}/></aside></div>
    {p.pageSections.showMainServices&&<div className="seo-related"><ServiceExploreCarousel catalog={p.relatedServices.length ? seoServices.filter(s => p.relatedServices.includes(s.slug)) : undefined}/></div>}
    {(p.relatedLinks.some(l=>safeHref(l.url))||relatedPages.length>0)&&<section className="seo-related"><h2>Related links</h2><div className="seo-related-grid">{relatedPages.map(l=><Link key={l.slug} href={'/'+l.slug}>{l.title} →</Link>)}{p.relatedLinks.map((l,i)=>{const href=safeHref(l.url);return !href?null:href.startsWith('/')?<Link key={i} href={href}>{l.title} →</Link>:<a key={i} href={href} target="_blank" rel="noopener noreferrer">{l.title} ↗</a>;})}</div></section>}
  </div>;
}
