import { seoServices } from '@/lib/seoServices';
import mammoth from 'mammoth';
import { NextResponse } from 'next/server';
import { currentAdminUser,hasPermission,sameOrigin } from '@/lib/adminAuth';
import { DEFAULT_SEO_IMAGE } from '@/lib/seoNormalize';
import { validateSeo } from '@/lib/seoPages';
import { parseSeoExample } from '@/lib/seoExampleParser';
import sanitizeHtml from 'sanitize-html';
export async function POST(req){
 const user=await currentAdminUser();if(!user)return NextResponse.json({error:'Please sign in.'},{status:401});if(!hasPermission(user,'seo'))return NextResponse.json({error:'Permission denied.'},{status:403});
 if(!sameOrigin(req))return NextResponse.json({error:'Invalid request.'},{status:403});
 if(Number(req.headers.get('content-length')||0)>2*1024*1024+65536)return NextResponse.json({error:'Document must be under 2 MB.'},{status:413});
 try{
  const body=await req.formData(),file=body.get('file'),rawText=body.get('text');
  let value='';
  if(typeof rawText==='string'&&rawText.trim()){if(Buffer.byteLength(rawText,'utf8')>2*1024*1024)return NextResponse.json({error:'Text must be under 2 MB.'},{status:413});value=rawText;}
  else {
   if(!file||typeof file.arrayBuffer!=='function'||file.size>2*1024*1024||!(/\.(docx|txt)$/i.test(file.name)))return NextResponse.json({error:'Choose a DOCX or TXT file under 2 MB.'},{status:400});
   const buffer=Buffer.from(await file.arrayBuffer());
   if(/\.docx$/i.test(file.name)){if(buffer[0]!==0x50||buffer[1]!==0x4b)return NextResponse.json({error:'Invalid DOCX file.'},{status:400});const result=await mammoth.convertToHtml({buffer});const markup=result.value.replace(/<li[^>]*>/gi,'- ').replace(/<h1[^>]*>/gi,'\n# ').replace(/<h2[^>]*>/gi,'\n## ').replace(/<h3[^>]*>/gi,'\n### ').replace(/<h4[^>]*>/gi,'\n#### ').replace(/<\/(?:h[1-4]|p|li|tr)>/gi,'\n').replace(/<br\s*\/?\s*>/gi,'\n');value=sanitizeHtml(markup,{allowedTags:[],allowedAttributes:{}});}
   else{value=buffer.toString('utf8');if(value.includes('\u0000'))return NextResponse.json({error:'Invalid text file.'},{status:400});}
  }
  if(/^\s*(?:URL|H1)\s*:/im.test(value)){
   const parsed=parseSeoExample(value);
   if(!parsed.page.slug&&!parsed.page.title)return NextResponse.json({error:'No URL or H1 found in the document.'},{status:400});
   try{validateSeo(parsed.page);}catch(e){parsed.warnings.push(e.message||'Review the imported fields.');}return NextResponse.json(parsed);
  }
  const page={status:'draft',metadata:{openGraphImageUrl:DEFAULT_SEO_IMAGE,twitterImageUrl:DEFAULT_SEO_IMAGE,featuredImageUrl:DEFAULT_SEO_IMAGE,indexEnabled:true,followEnabled:true,includeInSitemap:true,sitemapPriority:.7},hero:{imageUrl:DEFAULT_SEO_IMAGE},stats:[],sections:[],faqs:[],services:seoServices.map(service => service.slug),related:[],links:[],pageSections:{showMainServices:true,showCalculator:true,showFooter:true}},warnings=[];
  const fields={'page title':['pageTitle'],'url slug':['slug'],'short description':['shortDescription'],'meta title':['metaTitle'],'meta description':['metaDescription'],'primary keyword':['metadata','primaryKeyword'],'secondary keywords':['metadata','secondaryKeywords'],'canonical url':['canonical'],'open graph title':['metadata','openGraphTitle'],'open graph description':['metadata','openGraphDescription'],'open graph image url':['ogImage'],'twitter title':['metadata','twitterTitle'],'twitter description':['metadata','twitterDescription'],'twitter image url':['metadata','twitterImageUrl'],'featured image url':['metadata','featuredImageUrl'],'featured image alt':['metadata','featuredImageAlt'],'index':['metadata','indexEnabled'],'follow':['metadata','followEnabled'],'include in sitemap':['metadata','includeInSitemap'],'sitemap priority':['metadata','sitemapPriority'],'hero badge':['badge'],'h1 page title':['title'],'hero subtitle':['subtitle'],'hero description':['hero','description'],'hero image url':['heroImage'],'hero image alt':['hero','imageAlt'],'primary button text':['buttonText'],'primary button link':['buttonLink'],'secondary button text':['hero','secondaryButtonText'],'secondary button link':['hero','secondaryButtonLink'],'phone / whatsapp':['hero','phoneWhatsapp'],'main services':['pageSections','showMainServices'],'calculator / planning tool':['pageSections','showCalculator'],'footer':['pageSections','showFooter'],'related service slugs':['services'],'schema json-ld':['schema']};
  let block='',item=null;
  const push=()=>{if(!item)return;if(block==='stat'&&(item.label||item.value))page.stats.push(item);if(block==='section'&&(item.heading||item.bodyHtml))page.sections.push(item);if(block==='faq'&&(item.question||item.answer))page.faqs.push(item);if(block==='link'&&(item.title||item.url))page.links.push(item);item=null;};
  for(const raw of value.split(/\r?\n/)){const line=raw.trim();if(!line)continue;const h=line.toLowerCase();if(!line.includes(':')){if(h.startsWith('hero stat')){push();block='stat';item={};}else if(h.startsWith('content section')){push();block='section';item={bullets:[]};}else if(h.startsWith('faq')&&h.includes('repeatable')){push();block='faq';item={};}else if(h.startsWith('related link')&&h.includes('repeatable')){push();block='link';item={};}else{push();block='';}continue;}const i=line.indexOf(':'),key=line.slice(0,i).trim().toLowerCase().replace(/\s+/g,' '),v=line.slice(i+1).trim();if(!v||/^\[.*\]$/.test(v))continue;
   const blockFields={stat:{'stat label':'label','stat value':'value','display order':'displayOrder'},section:{'section heading':'heading','heading tag':'headingTag','layout type':'layout','body html':'bodyHtml','image url':'imageUrl','image alt':'imageAlt','display order':'displayOrder'},faq:{question:'question',answer:'answer','display order':'displayOrder'},link:{'link title':'title','link url':'url','display order':'displayOrder'}};
   if(item&&blockFields[block]?.[key]){const name=blockFields[block][key];item[name]=name==='displayOrder'?Number(v)||0:name==='headingTag'?v.toLowerCase():v;continue;}
   const target=fields[key];if(!target)continue;let val=v;if(['index','follow','include in sitemap','main services','calculator / planning tool','footer'].includes(key))val=!/^(no|false|0)$/i.test(v);if(key==='sitemap priority')val=Number(v);if(key==='related service slugs')val=v.split(',').map(x=>x.trim()).filter(Boolean);if(target.length===2)page[target[0]][target[1]]=val;else page[target[0]]=val;
  }push();if(page.heroImage)page.hero.imageUrl=page.heroImage;if(!page.title)page.title=page.pageTitle||'';if(!page.slug&&!page.title)return NextResponse.json({error:'No page title or slug found in the template.'},{status:400});if(page.schema)try{JSON.parse(page.schema);}catch{warnings.push('Schema JSON is invalid; correct it before saving.');}
  try{validateSeo(page);}catch(e){warnings.push(e.message||'Review the imported fields.');}return NextResponse.json({page,warnings});
 }catch{return NextResponse.json({error:'Could not read this DOCX file.'},{status:400});}
}
