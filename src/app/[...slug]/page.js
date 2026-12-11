import { notFound } from 'next/navigation';
import { publishedSeo } from '@/lib/seoPages';
import { normalizeSeoPage } from '@/lib/seoNormalize';
import { pool } from '@/lib/db';
import SEOPageRenderer from '@/components/seo/SEOPageRenderer';
export const dynamic='force-dynamic';
const pathFrom=value=>Array.isArray(value)?value.join('/'):value;
async function find(slug){try{return await publishedSeo(pathFrom(slug));}catch{return null;}}
export async function generateMetadata({params}){
  const row=await find(params.slug);if(!row)return {};
  const p=normalizeSeoPage(row), m=p.metadata, title=m.metaTitle||p.pageTitle, description=m.metaDescription||p.hero.subtitle;
  return {title,description,keywords:[m.primaryKeyword,m.secondaryKeywords].filter(Boolean).join(', '),alternates:{canonical:m.canonicalUrl||'https://www.zentrixinfotech.com/'+p.slug},robots:{index:m.indexEnabled,follow:m.followEnabled},openGraph:{title:m.openGraphTitle||title,description:m.openGraphDescription||description,images:[m.openGraphImageUrl]},twitter:{card:'summary_large_image',title:m.twitterTitle||title,description:m.twitterDescription||description,images:[m.twitterImageUrl]}};
}
export default async function SeoLanding({params}){
  const row=await find(params.slug);if(!row)notFound();const p=normalizeSeoPage(row);let related=[];
  if(p.related.length)try{related=(await pool.query("SELECT slug,title FROM seo_pages WHERE status='published' AND slug=ANY($1::text[])",[p.related])).rows;}catch{}
  return <SEOPageRenderer page={row} relatedPages={related}/>;
}
