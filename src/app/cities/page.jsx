// The CMS loader converts .js pages to client components. Keep this route server-rendered.
import { citiesList } from '@/lib/listModules';
import CityDirectory from './CityDirectory';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Cities We Serve | Zentrix Infotech',
  description: 'Find website development, software and digital marketing services in your city.',
  alternates: { canonical: '/cities' },
};

export default async function CitiesPage({ searchParams }) {
  let seed = null;
  try { const params = new URLSearchParams(searchParams); params.set('limit', '100'); const {items,pagination}=await citiesList(params); seed={cities:items,pagination}; } catch {}
  return <CityDirectory seed={seed} />;
}
