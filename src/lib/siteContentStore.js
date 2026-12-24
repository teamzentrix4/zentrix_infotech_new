import { pool } from './db';

export async function loadSiteContent() {
  const { rows } = await pool.query("SELECT section, field, value FROM site_content WHERE section <> 'lib/projectsData'");
  const overrides = {};
  for (const { section, field, value } of rows) {
    (overrides[section] ||= {})[field] = value;
  }
  return overrides;
}
