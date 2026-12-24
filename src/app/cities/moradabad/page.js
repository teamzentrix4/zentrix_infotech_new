import MoradabadPage from '../../moradabad/page';
import CityHubPage from '../CityHubPage';
import PreviewClient from '../../city-hub-preview/[slug]/PreviewClient';
import { cityHubMetadata, getCityHubBySlug } from '@/lib/cityHubPages';

const legacyMetadata = {
  title: 'Zentrix Infotech | IT & Digital Marketing in Moradabad',
  description: 'Zentrix Infotech is an IT and digital marketing company in Moradabad offering SEO, website development, custom software, mobile apps and advertising services.',
  keywords: [
    'IT Company in Moradabad',
    'Digital Marketing Company in Moradabad',
    'Software Company in Moradabad',
    'Website Development Company in Moradabad',
    'SEO Company in Moradabad',
    'Social Media Marketing in Moradabad',
    'App Development Company in Moradabad',
    'Custom Software Development in Moradabad',
    'Google Ads Agency in Moradabad',
    'CRM Software Moradabad',
    'ERP Software Moradabad',
    'Video Editing Services in Moradabad',
    'Zentrix Infotech',
  ],
  alternates: {
    canonical: 'https://www.zentrixinfotech.com/cities/moradabad',
  },
  openGraph: {
    title: 'Zentrix Infotech | IT & Digital Marketing in Moradabad',
    description: 'Zentrix Infotech is an IT and digital marketing company in Moradabad offering SEO, website development, custom software, mobile apps and advertising services.',
    url: 'https://www.zentrixinfotech.com/cities/moradabad',
    type: 'website',
  },
};

export async function generateMetadata() {
  const page = await getCityHubBySlug('moradabad');
  return page ? cityHubMetadata(page, 'moradabad') : legacyMetadata;
}

export default async function MoradabadCityPage({ searchParams }) {
  if (searchParams?.preview === '1') return <PreviewClient slug="moradabad" />;
  const page = await getCityHubBySlug('moradabad');
  return page ? <CityHubPage page={page} /> : <MoradabadPage />;
}
