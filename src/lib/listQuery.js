import { pool } from './db';

export class ListQueryError extends Error { constructor(message) { super(message); this.status = 400; } }
export const listHeaders = { 'Cache-Control': 'private, no-store' };
const text = (params, name, max = 200) => {
  const value = params.get(name) || '';
  if (value.length > max || /[\u0000-\u001f\u007f]/.test(value)) throw new ListQueryError(`Invalid ${name}.`);
  return value.trim();
};
export function readListQuery(params, config) {
  for (const key of params.keys()) {
    if (params.getAll(key).length > 1) throw new ListQueryError('Duplicate query parameter.');
  }
  const integer = (key, fallback, max) => {
    const value = params.get(key);
    if (value === null || value === '') return fallback;
    if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) > max) throw new ListQueryError(`Invalid ${key}.`);
    return Number(value);
  };
  const sortBy = params.get('sortBy') || params.get('sort') || config.defaultSort || 'updated_at';
  const sortOrder = params.get('sortOrder') || params.get('direction') || config.defaultOrder || 'desc';
  if (!Object.hasOwn(config.sorts, sortBy) || !['asc', 'desc'].includes(sortOrder)) throw new ListQueryError('Invalid sorting option.');
  const query = { page: integer('page', 1, 1000000), limit: integer('limit', config.limit || 20, 100), search: text(params, 'search'), sortBy, sortOrder, filters: {} };
  for (const [key, definition] of Object.entries(config.filters || {})) {
    const value = text(params, key, definition.max || 200);
    if (value && definition.allowed && !definition.allowed.includes(value)) throw new ListQueryError(`Invalid ${key}.`);
    if (value && definition.validate && !definition.validate(value)) throw new ListQueryError(`Invalid ${key}.`);
    if (value) query.filters[key] = value;
  }
  if (query.filters.dateFrom && query.filters.dateTo && query.filters.dateFrom > query.filters.dateTo) throw new ListQueryError('Invalid date range.');
  return query;
}
export function escapeLike(value) { return value.replace(/[\\%_]/g, '\\$&'); }
// Source, column and filter expressions are server-owned constants, never request SQL.
export async function queryList(params, config, executor = pool) {
  const query = readListQuery(params, config);
  const values = [...(config.values || [])];
  const conditions = [];
  const bind = value => { values.push(value); return '$' + values.length; };
  if (query.search && config.search) conditions.push(`(${config.search}) ILIKE ${bind('%' + escapeLike(query.search) + '%')}`);
  for (const [key, value] of Object.entries(query.filters)) conditions.push(config.filters[key].sql(bind(value)));
  const limit = bind(query.limit), requestedPage = bind(query.page);
  const order = `${config.sorts[query.sortBy]} ${query.sortOrder.toUpperCase()} NULLS LAST, ${config.tie || 'id'} ASC`;
  const counts = conditions.length ? '(SELECT count(*)::int FROM filtered)' : 'total_records';
  const sql = `WITH base AS NOT MATERIALIZED (${config.source}),
    filtered AS NOT MATERIALIZED (SELECT * FROM base ${conditions.length ? 'WHERE ' + conditions.join(' AND ') : ''}),
    counts AS (SELECT total_records, ${counts} AS filtered_records FROM (SELECT count(*)::int AS total_records FROM base) totals),
    bounds AS (SELECT *, GREATEST(1, CEIL(filtered_records::numeric / ${limit}::int)::int) AS total_pages FROM counts),
    paging AS (SELECT *, LEAST(${requestedPage}::int, total_pages) AS current_page FROM bounds)
    SELECT paging.*, ${config.summary ? '(' + config.summary + ') AS summary,' : ''} COALESCE((SELECT jsonb_agg(to_jsonb(items)) FROM
      (SELECT ${config.select || '*'} FROM filtered ORDER BY ${order} LIMIT ${limit}::int OFFSET ((SELECT current_page FROM paging)-1)*${limit}) items), '[]'::jsonb) AS items
    FROM paging`;
  const { rows } = await executor.query(sql, values);
  const row = rows[0];
  return { items: row.items, ...(config.summary ? {summary:row.summary} : {}), pagination: { totalRecords: row.total_records, filteredRecords: row.filtered_records, page: row.current_page, totalPages: row.total_pages, pageSize: query.limit, limit: query.limit, total: row.filtered_records } };
}
export const dateFilter = column => ({ validate: value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value, sql: p => `${column} >= ${p}::date` });
export const endDateFilter = column => ({ ...dateFilter(column), sql: p => `${column} < ${p}::date + interval '1 day'` });
