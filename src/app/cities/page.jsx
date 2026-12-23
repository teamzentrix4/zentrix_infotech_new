// The CMS loader converts .js pages to client components. Keep this route server-rendered.
import { listCities } from '@/lib/cities';
import CityDirectory from './CityDirectory';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Cities We Serve | Zentrix Infotech',
  description: 'Find website development, software and digital marketing services in your city.',
  alternates: { canonical: '/cities' },
};

export default async function CitiesPage() {
  const cities = await listCities();
  return <CityDirectory cities={cities} />;
}
