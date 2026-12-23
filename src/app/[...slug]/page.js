import { notFound } from 'next/navigation';
import { cache } from 'react';
import { findCity } from '@/lib/cities';
import CityDetail from '../cities/CityDetail';
import { publishedSeo } from '@/lib/seoPages';
import { normalizeSeoPage } from '@/lib/seoNormalize';
import { pool } from '@/lib/db';
import SEOPageRenderer from '@/components/seo/SEOPageRenderer';
export const dynamic='force-dynamic';
const pathFrom=value=>Array.isArray(value)?value.join('/'):value;
const find = cache(async path => {
  const row = await publishedSeo(path);
  if (row) return { row };
  const city = /^cities\/([^/]+)$/.exec(path);
  return city ? { city: await findCity(city[1]) } : {};
});
export async function generateMetadata({params}){
  const { row, city } = await find(pathFrom(params.slug));
  if (city) return { title: city.name + ' | Zentrix Infotech', description: city.description, alternates: { canonical: '/cities/' + city.slug }, openGraph: { images: [city.image_url] } };
  if (!row) return {};
  const p=normalizeSeoPage(row), m=p.metadata, title=m.metaTitle||p.pageTitle, description=m.metaDescription||p.hero.subtitle;
  return {title,description,keywords:[m.primaryKeyword,m.secondaryKeywords].filter(Boolean).join(', '),alternates:{canonical:m.canonicalUrl||'https://www.zentrixinfotech.com/'+p.slug},robots:{index:m.indexEnabled,follow:m.followEnabled},openGraph:{title:m.openGraphTitle||title,description:m.openGraphDescription||description,images:[m.openGraphImageUrl]},twitter:{card:'summary_large_image',title:m.twitterTitle||title,description:m.twitterDescription||description,images:[m.twitterImageUrl]}};
}
export default async function SeoLanding({params}){
  const { row, city } = await find(pathFrom(params.slug));
  if (city) return <CityDetail city={city} />;
  if(!row)notFound();const p=normalizeSeoPage(row);let related=[];
  if(p.related.length)try{related=(await pool.query("SELECT slug,title FROM seo_pages WHERE status='published' AND slug=ANY($1::text[])",[p.related])).rows;}catch{}
  return <SEOPageRenderer page={row} relatedPages={related}/>;
}
