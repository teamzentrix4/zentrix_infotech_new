import { cache } from 'react';
import catalog from './siteContentCatalog';
import { pool } from './db';
import { queryList } from './listQuery';

const section = 'lib/projectsData';
const [field, definition] = Object.entries(catalog[section] || {}).find(([,f]) => f.label === 'projectRecords') || [];
const source = `FROM jsonb_array_elements(COALESCE(
  (SELECT value FROM site_content WHERE section=$1 AND field=$2), $3::jsonb
)) WITH ORDINALITY AS records(project, position)`;
const values = [section, field, JSON.stringify(definition?.value || [])];

export const findProject = cache(async (slug, alias) => {
  const {rows} = await pool.query(`SELECT project ${source}
    WHERE project->>'slug' IN ($4,$5) ORDER BY (project->>'slug'=$4) DESC LIMIT 1`, [...values,slug,alias]);
  return rows[0]?.project;
});

export function projectList(params) {
  return queryList(params, {
    source: `SELECT position AS id, project->>'slug' AS slug, project->>'title' AS title,
      project->>'category' AS category, project->>'description' AS description,
      project->>'cover' AS cover, project->>'liveUrl' AS "liveUrl"
      ${source} WHERE project->>'listed'='true'`,
    values, defaultSort:'position', defaultOrder:'asc', limit:12,
    sorts:{position:'id',name:'lower(title)',title:'lower(title)',category:'lower(category)'},
    search:"concat_ws(' ', title, category, description)",
    filters:{category:{sql:p=>`lower(category)=lower(${p})`},exclude:{sql:p=>`slug<>${p}`}}
  });
}
