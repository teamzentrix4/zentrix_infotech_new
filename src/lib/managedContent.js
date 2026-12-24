import catalog from '@/lib/siteContentCatalog';
import { pool } from './db';

export async function managedField(section, label) {
  const fields = catalog[section] || {};
  const entry = Object.entries(fields).find(([, field]) => field.label === label);
  if (!entry) return undefined;
  const [id, field] = entry;
  try {
    const { rows } = await pool.query('SELECT value FROM site_content WHERE section=$1 AND field=$2',[section,id]);
    return rows[0]?.value ?? field.value;
  } catch { return field.value; }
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
