'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

export default function useServerList(endpoint, { initial = {}, enabled = true, syncUrl = false, seed = null, params: extraParams = {} } = {}) {
  const defaults = useRef({ search: '', page: 1, limit: 20, ...initial });
  const [query, setState] = useState(defaults.current);
  const [ready, setReady] = useState(!syncUrl);
  const [data, setData] = useState(seed);
  const [loading, setLoading] = useState(enabled && !seed);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [settledSearch, setSettledSearch] = useState(query.search);
  const sequence = useRef(0);
  const initialResult = useRef(Boolean(seed));
  const correctedPage = useRef(null);
  const reload = useCallback(() => setRevision(value => value + 1), []);
  const setQuery = useCallback(change => setState(previous => {
    const patch = typeof change === 'function' ? change(previous) : change;
    return { ...previous, ...patch, page: Object.hasOwn(patch, 'page') ? patch.page : 1 };
  }), []);
  useEffect(() => {
    if (!syncUrl) return;
    const read = () => {
      const params = new URLSearchParams(window.location.search), next = { ...defaults.current };
      for (const key of Object.keys(next)) if (params.has(key)) next[key] = ['page','limit'].includes(key) ? Number(params.get(key)) : params.get(key);
      setState(next); setSettledSearch(next.search); setReady(true);
    };
    read(); window.addEventListener('popstate', read);
    return () => window.removeEventListener('popstate', read);
  }, [syncUrl]);
  useEffect(() => { const timer = setTimeout(() => setSettledSearch(query.search), 350); return () => clearTimeout(timer); }, [query.search]);
  const serialized = JSON.stringify({ ...query, ...extraParams });
  useEffect(() => {
    const id = ++sequence.current, controller = new AbortController();
    if (!enabled || !ready) return () => controller.abort();
    if (initialResult.current) {
      initialResult.current=false;
      if (seed.pagination.page === query.page) return () => controller.abort();
    }
    setLoading(true); setError('');
    // Abort the previous request immediately on a keystroke, including the debounce window.
    if (query.search !== settledSearch) return () => controller.abort();
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...query, ...extraParams })) if (value !== '' && value !== null && value !== undefined) params.set(key, String(value));
    if (syncUrl) {
      const url = new URL(window.location.href);
      for (const key of Object.keys(defaults.current)) { url.searchParams.delete(key); if (params.has(key)) url.searchParams.set(key, params.get(key)); }
      window.history.replaceState(window.history.state, '', url);
    }
    if (correctedPage.current === serialized) {
      correctedPage.current=null;
      setLoading(false);
      return () => controller.abort();
    }
    fetch(endpoint + '?' + params, { cache: 'no-store', signal: controller.signal }).then(async response => {
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'Unable to load records.');
      if (!controller.signal.aborted && sequence.current === id) {
        setData(body);
        if (body.pagination?.page && body.pagination.page !== Number(query.page)) {
          correctedPage.current=JSON.stringify({...query,page:body.pagination.page,...extraParams});
          setState(previous => ({ ...previous, page: body.pagination.page }));
        }
      }
    }).catch(reason => { if (!controller.signal.aborted && sequence.current === id) setError(reason.message || 'Unable to load records.'); })
      .finally(() => { if (!controller.signal.aborted && sequence.current === id) setLoading(false); });
    return () => controller.abort();
  }, [endpoint, serialized, settledSearch, enabled, ready, revision, syncUrl]);
  return { data: error ? null : data, query, setQuery, loading, error, reload, pagination: data?.pagination || { page: 1, totalPages: 1, totalRecords: 0, filteredRecords: 0, pageSize: Number(query.limit), limit: Number(query.limit), total: 0 } };
}
