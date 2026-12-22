import catalog from '@/lib/siteContentCatalog';
import { loadSiteContent } from '@/lib/siteContentStore';

async function overrides() {
  try { return await loadSiteContent(); } catch { return {}; }
}

export async function managedField(section, label) {
  const fields = catalog[section] || {};
  const entry = Object.entries(fields).find(([, field]) => field.label === label);
  if (!entry) return undefined;
  const [id, field] = entry;
  const current = await overrides();
  return current[section]?.[id] ?? field.value;
}

export async function managedCollection(section, label) {
  const value = await managedField(section, label);
  return Array.isArray(value) ? value : [];
}

export function metadataFromRecord(record, fallbackTitle) {
  const title = String(record?.metaTitle || record?.title || fallbackTitle || 'Zentrix Infotech').trim();
  const description = String(record?.metaDescription || record?.description || record?.tagline || '').trim();
  const keywords = String(record?.metaKeywords || '').split(',').map(value => value.trim()).filter(Boolean);
  return { title, description, keywords };
}
