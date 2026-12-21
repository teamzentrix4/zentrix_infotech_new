import { seoServices } from '@/lib/seoServices';
const escape = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const metadataKeys = new Set(['url','url slug','meta title','meta description','keywords','badge','h1','subtitle','chips','services','related']);

function looksLikeSubheading(value) {
  return /^(?:step|phase|stage|tip|point)\s*\d+\b/i.test(value);
}

function looksLikeSectionHeading(value) {
  const text=String(value||'').trim(),words=text.split(/\s+/).filter(Boolean);
  if(text.length<4||text.length>160||words.length<2||words.length>20||/[.!;,]$/.test(text)||looksLikeSubheading(text))return false;
  if(/^(?:what|why|how|when|where|who|key\b|benefits?\b|advantages?\b|our\b|the\b|platform\b|services?\b|process\b|workflow\b|strategy\b|strategies\b|features?\b|solutions?\b|conclusion\b|overview\b|introduction\b)/i.test(text))return true;
  const meaningful=words.filter(word=>/^[A-Z0-9]/.test(word)||/^(?:and|or|of|for|to|in|with|a|an|the)$/i.test(word)).length;
  return words.length<=12&&meaningful/words.length>=.75;
}

export function parseSeoExample(text) {
  const page={status:'draft',stats:[],sections:[],faqs:[],services:seoServices.map(service => service.slug),related:[],links:[]},warnings=[],unmapped=[];
  let section=null,faq=null,inFaq=false;
  function finishSection(){if(!section)return;section.bodyHtml=section.parts.join('');delete section.parts;if(section.heading||section.bodyHtml||section.bullets.length)page.sections.push(section);section=null;}
  function finishFaq(){if(!faq)return;page.faqs.push(faq);faq=null;}
  function startSection(heading, options={}){finishSection();section={heading:heading.trim(),headingTag:options.headingTag||'h2',layout:options.layout||'standard',bullets:[],parts:options.parts||[],...(options.callout?{callout:options.callout}:{})};}

  for(const raw of String(text||'').split(/\r?\n/)){
    const line=raw.trim().replace(/\*\*/g,'');
    if(!line)continue;
    if(isSeoTemplateLabel(line.replace(/^#{1,4}\s+/, '').replace(/:$/, '')))continue;
    if(/^(?:frequently asked questions|faqs?)\s*:?\s*$/i.test(line)){
      finishSection();
      finishFaq();
      inFaq=true;
      continue;
    }
    const markdownHeading=line.match(/^(#{1,4})\s+(.+)$/);
    if(markdownHeading){
      finishFaq();
      const level=markdownHeading[1].length,title=markdownHeading[2].trim();
      inFaq=/^(frequently asked questions|faqs?)\b/i.test(title);
      if(inFaq){finishSection();continue;}
      if(level>=3&&section){const tag=Math.min(level,4);section.parts.push(`<h${tag}>${escape(title)}</h${tag}>`);}
      else startSection(title,{headingTag:level>=3?'h3':'h2'});
      continue;
    }
    const q=line.match(/^Q(?:uestion)?\s*:\s*(.+)$/i);
    if(q){finishSection();finishFaq();inFaq=true;faq={question:q[1],answer:''};continue;}
    const a=line.match(/^A(?:nswer)?\s*:\s*(.+)$/i);
    if(a&&inFaq){if(faq)faq.answer=a[1];else warnings.push('Answer without a question was skipped.');continue;}
    const match=line.match(/^([^:]{1,100}):\s*(.*)$/);
    if(match){
      const key=match[1].trim().toLowerCase(),value=match[2].trim();
      if(!value){
        if(!metadataKeys.has(key)&&looksLikeSectionHeading(match[1]))startSection(match[1]);
        continue;
      }
      if(key==='url'||key==='url slug'){page.slug=value.replace(/^https?:\/\/[^/]+\/?/i,'').replace(/^\/+|\/+$/g,'');continue;}
      if(key==='meta title'){page.metaTitle=value;continue;}
      if(key==='meta description'){page.metaDescription=value;continue;}
      if(key==='keywords'){page.keywords=value;continue;}
      if(key==='badge'){page.badge=value;continue;}
      if(key==='h1'){page.title=value;page.pageTitle=value;continue;}
      if(key==='subtitle'){page.subtitle=value;continue;}
      if(key==='chips'){page.stats=value.split(';').map(item=>{const [label,...rest]=item.split('|');return {label:(label||'').trim(),value:rest.join('|').trim()};}).filter(item=>item.label&&item.value);continue;}
      if(key==='services'){page.services=value.split(',').map(x=>x.trim()).filter(Boolean);continue;}
      if(key==='related'){page.links=value.split(',').map(x=>x.trim()).filter(Boolean).map(url=>({title:url.split('/').filter(Boolean).pop().replace(/-/g,' '),url:url.startsWith('/')||/^https?:\/\//i.test(url)?url:'/'+url}));continue;}
      if(/^why choose\b/.test(key)){startSection(match[1],{layout:'highlight',callout:match[1].trim(),parts:['<p>'+escape(value)+'</p>']});continue;}
      if(section&&looksLikeSubheading(match[1])){section.parts.push('<h3>'+escape(line)+'</h3>');continue;}
      if(!metadataKeys.has(key)&&looksLikeSectionHeading(match[1])){startSection(match[1],{parts:['<p>'+escape(value)+'</p>']});continue;}
    }
    if(inFaq&&faq){faq.answer+=(faq.answer?' ':'')+line;continue;}
    if(!inFaq&&looksLikeSectionHeading(line)){startSection(line);continue;}
    if(section){
      const bullet=line.match(/^[-•]\s+(.+)$/);
      if(bullet)section.bullets.push(bullet[1]);
      else if(looksLikeSubheading(line))section.parts.push('<h3>'+escape(line)+'</h3>');
      else section.parts.push('<p>'+escape(line)+'</p>');
    }else if(!inFaq)unmapped.push(line);
  }
  finishSection();finishFaq();
  if(!page.slug)warnings.push('URL is missing. Add it before saving.');
  if(!page.title)warnings.push('H1 is missing. Add it before saving.');
  return {page,warnings,unmapped};
}
import { isSeoTemplateLabel } from './seoTemplateLabels.js';
