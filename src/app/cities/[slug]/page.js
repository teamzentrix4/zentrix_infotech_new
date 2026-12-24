import { notFound } from 'next/navigation';
import CityHubPage from '../CityHubPage';
import PreviewClient from '../../city-hub-preview/[slug]/PreviewClient';
import { cityHubMetadata, getCityHubBySlug } from '@/lib/cityHubPages';

export const dynamic = 'force-dynamic';
export async function generateMetadata({ params }) {
  const page = await getCityHubBySlug(params.slug);
  return page ? cityHubMetadata(page, params.slug) : { title: 'City hub not found | Zentrix Infotech' };
}
export default async function DynamicCityHub({ params, searchParams }) {
  if (searchParams?.preview === '1') return <PreviewClient slug={params.slug} />;
  const page = await getCityHubBySlug(params.slug);
  if (!page) notFound();
  return <CityHubPage page={page} />;
}
