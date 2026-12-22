import catalog from '@/lib/siteContentCatalog';
import { loadSiteContent } from '@/lib/siteContentStore';
import { metadataFromRecord } from '@/lib/managedContent';

export async function generateMetadata({ params }) {
  const parts = Array.isArray(params?.slug) ? params.slug : [params?.slug].filter(Boolean);
  const path = parts.join('/');
  const sections = Object.keys(catalog).filter(section => section.startsWith('lib/servicesData/'));
  const section = sections.includes(`lib/servicesData/${path}`)
    ? `lib/servicesData/${path}`
    : sections.find(item => item.endsWith('/' + parts.at(-1)));
  if (!section) return {};

  const fields = catalog[section] || {};
  let values = {};
  try { values = await loadSiteContent(); } catch {}
  const record = Object.fromEntries(Object.entries(fields).map(([id, field]) => [field.label, values[section]?.[id] ?? field.value]));
  return metadataFromRecord(record, 'Zentrix Infotech Services');
}

export default function ServiceDetailLayout({ children }) {
  return children;
}
