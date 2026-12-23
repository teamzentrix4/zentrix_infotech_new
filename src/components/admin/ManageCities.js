'use client';

import { useEffect, useState } from 'react';
import { readApiResponse } from '@/lib/readApiResponse';
import { cityExploreHref } from '@/lib/cityLinks';
import './manage-cities.css';

const blank = { name: '', slug: '', explore_slug: '', description: '', image_url: '', visible: true };
const slugify = name => name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

async function request(options = {}, url = '/api/admin/cities') {
  const response = await fetch(url, { cache: 'no-store', ...options });
  const result = await readApiResponse(response);
  if (!response.ok) throw new Error(result.error || 'Unable to save changes.');
  return result;
}

export default function ManageCities() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(null);
  const [manualSlug, setManualSlug] = useState(false);
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    request({ signal: controller.signal })
      .then(data => setCities(data.cities))
      .catch(err => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);

  function edit(city) {
    setError('');
    setNotice('');
    setForm(city);
    setManualSlug(Boolean(city?.id));
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    event.target.value = '';
    setError('');
    if (file.size > 25 * 1024 * 1024 || !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return setError('Choose a JPG, PNG or WebP image up to 25 MB.');
    }
    const body = new FormData();
    body.append('file', file);
    setBusy('upload');
    try {
      const { url } = await request({ method: 'POST', body }, '/api/admin/blog/upload');
      setForm(previous => ({ ...previous, image_url: url }));
    } catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }

  async function save(city, remove = false) {
    if (remove && !window.confirm('Remove the ' + city.name + ' card? Any separate SEO page will be kept.')) return;
    setError('');
    setNotice('');
    setBusy('save');
    try {
      const result = await request({
        method: remove ? 'DELETE' : city.id ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(remove ? { id: city.id } : city)
      });
      setCities(items => remove ? items.filter(item => item.id !== city.id)
        : city.id ? items.map(item => item.id === city.id ? result.city : item) : [...items, result.city]);
      setForm(null);
      setSearch('');
      setNotice(result.city.name + (remove ? ' removed.' : ' saved.'));
    } catch (err) { setError(err.message); }
    finally { setBusy(''); }
  }

  const matching = cities.filter(city => (city.name + ' ' + city.slug).toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <section className="admin-section city-manager">
      <div className="admin-intro">
        <div>
          <h1>Manage Cities</h1>
          <p>Choose which cards appear on the <a href="/cities" target="_blank" rel="noreferrer">Cities page ↗</a>.</p>
        </div>
        {!form && <button className="city-primary" disabled={!!busy || loading} onClick={() => edit(blank)}>+ Add City</button>}
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {notice && <p role="status" className="city-notice">{notice}</p>}
      {form ? (
        <form className="city-panel" onSubmit={event => { event.preventDefault(); save(form); }}>
          <h2>{form.id ? 'Edit city' : 'New city'}</h2>
          <fieldset className="city-editor" disabled={!!busy}>
            <div className="city-fields">
              <label>City name
                <input required maxLength={100} placeholder="Moradabad" value={form.name} onChange={event => {
                  const name = event.target.value;
                  setForm({ ...form, name, slug: manualSlug ? form.slug : slugify(name) });
                }} />
              </label>
              <label>URL slug
                <span className="city-slug"><span>/cities/</span><input required maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" title="Use lowercase letters, numbers and hyphens" placeholder="moradabad" value={form.slug} onChange={event => {
                  setManualSlug(Boolean(event.target.value));
                  setForm({ ...form, slug: event.target.value.toLowerCase() });
                }} /></span>
              </label>
              <label>Explore page slug (optional)
                <input maxLength={502} placeholder="web-development-in-moradabad" value={form.explore_slug || ''} onChange={event => setForm({ ...form, explore_slug: event.target.value })} />
                <small>Enter the published page slug or path, e.g. /services/web-development. Leave blank to use /cities/{form.slug || 'city-name'}.</small>
              </label>
              <label>Short description
                <textarea required rows={4} maxLength={300} value={form.description} onChange={event => setForm({ ...form, description: event.target.value })} />
                <small>Cards show up to two lines. {form.description.length}/300</small>
              </label>
              <label className="city-check"><input type="checkbox" checked={form.visible} onChange={event => setForm({ ...form, visible: event.target.checked })} /> Show on Cities page</label>
            </div>
            <div className="city-fields">
              <label>City image
                {form.image_url ? <img className="city-preview" src={form.image_url} alt="City card preview" /> : <span className="city-preview">Choose a landscape image</span>}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={upload} />
                <small role="status">{busy === 'upload' ? 'Uploading…' : 'JPG, PNG or WebP up to 25 MB. A 2:1 image fits best.'}</small>
              </label>
            </div>
          </fieldset>
          <div className="city-actions">
            <button type="button" disabled={!!busy} onClick={() => edit(null)}>Cancel</button>
            <button className="city-primary" disabled={!!busy || !form.image_url}>{busy === 'save' ? 'Saving…' : form.id ? 'Save changes' : 'Save city'}</button>
          </div>
        </form>
      ) : (
        <div className="city-panel">
          <div className="city-tools">
            <h2>City cards ({cities.length})</h2>
            <input type="search" aria-label="Search cities" placeholder="Search cities" value={search} onChange={event => setSearch(event.target.value)} />
          </div>
          {loading ? <p>Loading cities…</p> : !matching.length && !error && <p>{cities.length ? 'No matching cities.' : 'Add your first city to get started.'}</p>}
          {matching.map(city => (
            <article className="city-row" key={city.id}>
              <img src={city.image_url} alt="" loading="lazy" />
              <div><h3>{city.name}</h3>
                {city.visible ? <a href={'/cities/' + city.slug} target="_blank" rel="noreferrer">/cities/{city.slug} ↗</a> : <small>Hidden · /cities/{city.slug}</small>}
                <p>{city.description}</p>
                <small>Explore destination: <a href={cityExploreHref(city)} target="_blank" rel="noreferrer">{cityExploreHref(city)}</a></small>
              </div>
              <div className="city-actions">
                <button disabled={!!busy} onClick={() => edit(city)}>Edit</button>
                <button className="city-remove" disabled={!!busy} onClick={() => save(city, true)}>Delete</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
