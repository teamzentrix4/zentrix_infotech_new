'use client';
import { useEffect, useState } from 'react';
import { blankCityHub } from '@/lib/cityHubDefaults';
import './manage-seo.css';
import './manage-city-hubs.css';

const clone = value => JSON.parse(JSON.stringify(value));
function normalizeDirectory(directory = {}) {
  if ((Array.isArray(directory.groups) || Array.isArray(directory.directLinks)) && !Array.isArray(directory.links)) return { ...directory, groups: directory.groups || [], directLinks: directory.directLinks || [] };
  const groups = new Map(), directLinks = [];
  for (const link of directory.links || []) {
    const category = link.category?.trim();
    if (!category) directLinks.push({ title: link.title || '', href: link.href || '' });
    else {
      if (!groups.has(category)) groups.set(category, []);
      groups.get(category).push({ title: link.title || '', href: link.href || '' });
    }
  }
  return { ...directory, groups: [...groups].map(([title, links]) => ({ title, links })), directLinks };
}
export default function ManageCityHubs() {
  const [cities, setCities] = useState([]), [slug, setSlug] = useState(''), [form, setForm] = useState(null);
  const [step, setStep] = useState(0);
  const tabs = ['SEO & Metadata', 'Hero Banner', 'Introduction & Services', 'Why Us & Industries', 'Directory, Contact & FAQs'];
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState(''), [importOpen, setImportOpen] = useState(false), [importText, setImportText] = useState(''), [importError, setImportError] = useState('');
  async function loadCities() {
    setBusy(true); setError('');
    try { const response = await fetch('/api/admin/city-hubs', { cache: 'no-store' }); const result = await response.json(); if (!response.ok) throw new Error(result.error); setCities(result.hubs || []); setSlug(current => current || new URLSearchParams(window.location.search).get('city') || ''); }
    catch (err) { setError(err.message || 'Unable to load city hubs.'); }
    finally { setBusy(false); }
  }
  useEffect(() => { loadCities(); }, []);
  useEffect(() => {
    if (!slug) { setForm(null); return; }
    const city = cities.find(item => item.slug === slug);
    if (!city) return;
    setError(''); setNotice('');
    fetch('/api/admin/city-hubs/' + encodeURIComponent(slug), { cache: 'no-store' }).then(async response => {
      const result = await response.json();
      if (response.status === 404) return { page: { slug, city_name: city.name, status: 'draft', data: blankCityHub(city) } };
      if (!response.ok) throw new Error(result.error || 'Unable to load hub.');
      return result;
    }).then(result => setForm({ ...result.page.data, directory: normalizeDirectory(result.page.data.directory), slug, city_name: city.name, status: result.page.status })).catch(err => setError(err.message));
  }, [slug, cities]);
  function update(path, value) {
    setForm(previous => {
      const next = clone(previous); let target = next;
      path.slice(0, -1).forEach(key => { target = target[key]; }); target[path[path.length - 1]] = value; return next;
    });
  }
  function arrayItem(path, index, key, value) { const current = form; const items = path.reduce((target, part) => target[part], current); update([...path, index, key], value); }
  function add(path, value) { const items = path.reduce((target, part) => target[part], form); update(path, [...items, value]); }
  function remove(path, index) { const items = path.reduce((target, part) => target[part], form); update(path, items.filter((_, itemIndex) => itemIndex !== index)); }
  async function save(status) {
    if (!form || busy) return;
    setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/admin/city-hubs/' + encodeURIComponent(slug), { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, status }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Unable to save hub.');
      setForm(current => ({ ...current, status: result.page.status })); setNotice(status === 'published' ? 'City hub published.' : 'Draft saved.'); await loadCities();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  }
  function applyImport() {
    try {
      const imported = JSON.parse(importText);
      if (!imported || typeof imported !== 'object' || Array.isArray(imported) || !imported.hero || !imported.intro) throw new Error('Paste a City Hub JSON template with hero and intro sections.');
      const object = value => value && typeof value === 'object' && !Array.isArray(value) ? value : {};
      setForm(current => {
        const base = blankCityHub({ name: current.city_name, slug });
        return {
          ...base, ...current, ...imported, slug, city_name: current.city_name, status: current.status,
          metadata: { ...base.metadata, ...object(imported.metadata) }, hero: { ...base.hero, ...object(imported.hero) },
          intro: { ...base.intro, ...object(imported.intro), paragraphs: Array.isArray(imported.intro?.paragraphs) ? imported.intro.paragraphs : base.intro.paragraphs },
          whyChooseUs: { ...base.whyChooseUs, ...object(imported.whyChooseUs), items: Array.isArray(imported.whyChooseUs?.items) ? imported.whyChooseUs.items : base.whyChooseUs.items },
          industries: { ...base.industries, ...object(imported.industries), items: Array.isArray(imported.industries?.items) ? imported.industries.items : base.industries.items },
          directory: normalizeDirectory({ ...base.directory, ...object(imported.directory) }),
          cta: { ...base.cta, ...object(imported.cta) },
          services: Array.isArray(imported.services) ? imported.services : base.services,
          faqs: Array.isArray(imported.faqs) ? imported.faqs : base.faqs,
        };
      });
      setImportError(''); setImportOpen(false); setNotice('City Hub content imported. Review it, then save or publish.');
    } catch (err) { setImportError(err instanceof SyntaxError ? 'That content is not valid JSON. Use the downloaded City Hub .txt template.' : err.message); }
  }
  const input = (label, value, onChange, area = false) => <label className="city-hub-field">{label}{area ? <textarea value={value || ''} onChange={event => onChange(event.target.value)} /> : <input value={value || ''} onChange={event => onChange(event.target.value)} />}</label>;
  const group = (title, children, action) => <section className="city-hub-edit-group"><header><h2>{title}</h2>{action}</header>{children}</section>;
  const renderItems = (title, path, items, fields, blank) => group(title, <div className="city-hub-edit-items">{(items || []).map((item, index) => <article key={index}><b>{title.slice(0, -1)} {index + 1}</b><button type="button" onClick={() => remove(path, index)}>Remove</button><div className="city-hub-edit-grid">{fields.map(([key, label, area]) => input(label, item[key], value => arrayItem(path, index, key, value), area))}</div></article>)}</div>, <button type="button" onClick={() => add(path, blank)}>+ Add</button>);
    return <section className="admin-section seo-manager seo-editor city-hub-manager"><div className="seo-editor-header"><div><strong>Manage City Hub Pages</strong><small>Build a city landing page with the shared City Hub template.</small></div><div className="city-hub-header-select"><label>Select city<select value={slug} onChange={event => { setStep(0); setSlug(event.target.value); }} disabled={busy}><option value="">Choose a city</option>{cities.map(city => <option key={city.slug} value={city.slug}>{city.name}{city.status ? ` · ${city.status}` : ' · No hub yet'}</option>)}</select></label>{slug && <small>Public URL: /cities/{slug}</small>}</div>{form && <div className="seo-header-actions"><span className={`city-hub-status is-${form.status}`}>{form.status}</span><button type="button" onClick={() => { setImportText(''); setImportError(''); setImportOpen(true); }}>Import content</button><button type="button" onClick={() => { try { localStorage.setItem(`city-hub-preview:${slug}`, JSON.stringify(form)); const tab = window.open(`/cities/${encodeURIComponent(slug)}?preview=1`, '_blank', 'noopener,noreferrer'); if (!tab) setError('Browser blocked the preview tab. Allow pop-ups for this site and try again.'); } catch { setError('Could not prepare the preview. Please try again.'); } }}>Preview</button><button type="button" disabled={busy} onClick={() => save('draft')}>Save draft</button><button type="button" className="seo-primary" disabled={busy} onClick={() => save('published')}>{busy ? 'Publishing…' : 'Publish hub'}</button></div>}</div>
    {error && <p className="admin-error" role="alert">{error}</p>}{notice && <p className="city-hub-notice" role="status">{notice}</p>}
    {!cities.length && !error && <p className="city-hub-empty">Add a city in Manage Cities before creating its hub page.</p>}
    {form && <div className="seo-wizard"><nav className="seo-tabs" aria-label="City Hub editor steps">{tabs.map((title, index) => <button type="button" key={title} className={step === index ? 'active' : ''} onClick={() => setStep(index)}>{index + 1}. {title}</button>)}</nav><div className="seo-wizard-body">
    {step === 0 && group('SEO and page details', <div className="city-hub-edit-grid">{input('Meta title', form.metadata.metaTitle, value => update(['metadata', 'metaTitle'], value))}{input('Meta description', form.metadata.metaDescription, value => update(['metadata', 'metaDescription'], value), true)}{input('Canonical URL', form.metadata.canonical, value => update(['metadata', 'canonical'], value))}{input('Keywords (comma separated)', form.metadata.keywords, value => update(['metadata', 'keywords'], value))}{input('Open Graph image URL', form.metadata.ogImage, value => update(['metadata', 'ogImage'], value))}</div>)}
    {step === 1 && group('Hero banner', <div className="city-hub-edit-grid">{input('Eyebrow', form.hero.eyebrow, value => update(['hero', 'eyebrow'], value))}{input('Main heading', form.hero.title, value => update(['hero', 'title'], value))}{input('Description', form.hero.description, value => update(['hero', 'description'], value), true)}{input('Primary button text', form.hero.primaryButtonText, value => update(['hero', 'primaryButtonText'], value))}{input('Primary button link', form.hero.primaryButtonLink, value => update(['hero', 'primaryButtonLink'], value))}{input('Second button text', form.hero.secondaryButtonText, value => update(['hero', 'secondaryButtonText'], value))}{input('Second button link', form.hero.secondaryButtonLink, value => update(['hero', 'secondaryButtonLink'], value))}</div>)}
    {step === 2 && <>
    {group('Introduction', <div className="city-hub-edit-grid">{input('Kicker', form.intro.kicker, value => update(['intro', 'kicker'], value))}{input('Heading', form.intro.heading, value => update(['intro', 'heading'], value))}{(form.intro.paragraphs || []).map((paragraph, index) => <div className="city-hub-paragraph-edit" key={index}>{input(`Paragraph ${index + 1}`, paragraph, value => update(['intro', 'paragraphs', index], value), true)}<button type="button" onClick={() => remove(['intro', 'paragraphs'], index)}>Remove</button></div>)}<button type="button" onClick={() => add(['intro', 'paragraphs'], '')}>+ Add paragraph</button>{input('Primary button text', form.intro.primaryButtonText, value => update(['intro', 'primaryButtonText'], value))}{input('Primary button link', form.intro.primaryButtonLink, value => update(['intro', 'primaryButtonLink'], value))}{input('Secondary button text', form.intro.secondaryButtonText, value => update(['intro', 'secondaryButtonText'], value))}{input('Secondary button link', form.intro.secondaryButtonLink, value => update(['intro', 'secondaryButtonLink'], value))}</div>)}
    {renderItems('Services', ['services'], form.services, [['title', 'Title'], ['description', 'Description', true], ['href', 'Link']], { title: '', description: '', href: '/services' })}</>}
    {step === 3 && <>
    {group('Why choose us', <div className="city-hub-edit-grid">{input('Kicker', form.whyChooseUs.kicker, value => update(['whyChooseUs', 'kicker'], value))}{input('Heading', form.whyChooseUs.heading, value => update(['whyChooseUs', 'heading'], value))}{input('Section introduction', form.whyChooseUs.description, value => update(['whyChooseUs', 'description'], value), true)}</div>)}
    {renderItems('Reasons', ['whyChooseUs', 'items'], form.whyChooseUs.items, [['title', 'Title'], ['description', 'Description', true]], { title: '', description: '' })}
    {group('Industries', <div className="city-hub-edit-grid">{input('Kicker', form.industries.kicker, value => update(['industries', 'kicker'], value))}{input('Heading', form.industries.heading, value => update(['industries', 'heading'], value))}{input('Description', form.industries.description, value => update(['industries', 'description'], value), true)}</div>)}
    {renderItems('Industry cards', ['industries', 'items'], form.industries.items, [['title', 'Title'], ['description', 'Description', true]], { title: '', description: '' })}</>}
    {step === 4 && <>
    {group('Service directory', <div className="city-hub-edit-grid">{input('Kicker', form.directory.kicker, value => update(['directory', 'kicker'], value))}{input('Heading', form.directory.heading, value => update(['directory', 'heading'], value))}{input('Description', form.directory.description, value => update(['directory', 'description'], value), true)}</div>)}
    {group('Directory links', <div className="city-hub-directory-edit-list">
      {form.directory.directLinks.map((link, index) => <article key={`direct-${index}`}><b>Direct link {index + 1}</b><button type="button" onClick={() => remove(['directory', 'directLinks'], index)}>Remove</button><div className="city-hub-edit-grid">{input('Link label', link.title, value => arrayItem(['directory', 'directLinks'], index, 'title', value))}{input('URL', link.href, value => arrayItem(['directory', 'directLinks'], index, 'href', value))}</div></article>)}
      {form.directory.groups.map((directoryGroup, groupIndex) => <article key={`group-${groupIndex}`}><b>Accordion group {groupIndex + 1}</b><button type="button" onClick={() => remove(['directory', 'groups'], groupIndex)}>Remove group</button><div className="city-hub-edit-grid">{input('Group heading', directoryGroup.title, value => arrayItem(['directory', 'groups'], groupIndex, 'title', value))}</div><div className="city-hub-directory-nested">{directoryGroup.links.map((link, linkIndex) => <div className="city-hub-directory-nested-item" key={linkIndex}><b>Link {linkIndex + 1}</b><button type="button" onClick={() => remove(['directory', 'groups', groupIndex, 'links'], linkIndex)}>Remove link</button><div className="city-hub-edit-grid">{input('Link label', link.title, value => arrayItem(['directory', 'groups', groupIndex, 'links'], linkIndex, 'title', value))}{input('URL', link.href, value => arrayItem(['directory', 'groups', groupIndex, 'links'], linkIndex, 'href', value))}</div></div>)}<button type="button" onClick={() => add(['directory', 'groups', groupIndex, 'links'], { title: '', href: '' })}>+ Add link to this group</button></div></article>)}
      {!form.directory.groups.length && !form.directory.directLinks.length && <p className="city-hub-directory-empty">Add direct links or create an accordion group with multiple links.</p>}
    </div>, <div className="city-hub-directory-actions"><button type="button" onClick={() => add(['directory', 'directLinks'], { title: '', href: '' })}>+ Add direct link</button><button type="button" onClick={() => add(['directory', 'groups'], { title: '', links: [{ title: '', href: '' }] })}>+ Add accordion group</button></div>)}
    {group('Contact callout', <div className="city-hub-edit-grid">{input('Heading', form.cta.heading, value => update(['cta', 'heading'], value))}{input('Description', form.cta.description, value => update(['cta', 'description'], value), true)}{input('Button text', form.cta.buttonText, value => update(['cta', 'buttonText'], value))}{input('Button link', form.cta.buttonLink, value => update(['cta', 'buttonLink'], value))}</div>)}
    {renderItems('FAQs', ['faqs'], form.faqs, [['question', 'Question', true], ['answer', 'Answer', true]], { question: '', answer: '' })}</>}
    <div className="seo-wizard-footer"><button type="button" disabled={step === 0} onClick={() => setStep(value => Math.max(0, value - 1))}>← Previous</button><div><span>Step {step + 1} of {tabs.length}</span><button type="button" className="seo-primary" disabled={step === tabs.length - 1} onClick={() => setStep(value => Math.min(tabs.length - 1, value + 1))}>Next →</button></div></div>
    </div></div>}
    {importOpen && <div className="city-hub-import-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget && !busy) setImportOpen(false); }}><section className="city-hub-import-dialog" role="dialog" aria-modal="true" aria-labelledby="city-hub-import-title"><header><div><h2 id="city-hub-import-title">Import City Hub content</h2><p>Paste JSON, or upload the downloaded .txt/.json template or a filled .docx file.</p></div><button type="button" onClick={() => setImportOpen(false)} disabled={busy} aria-label="Close import dialog">×</button></header><label className="city-hub-import-file">Choose file<input type="file" accept=".docx,.json,.txt,application/json,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={async event => { const file = event.target.files?.[0]; if (!file) return; try { if (file.size > 2 * 1024 * 1024) throw new Error('Choose a file under 2 MB.'); setImportError(''); if (/\.docx$/i.test(file.name)) { setBusy(true); const body = new FormData(); body.append('file', file); const response = await fetch('/api/admin/city-hubs/import', { method: 'POST', body }); const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Could not import this DOCX.'); setImportText(JSON.stringify(result.data, null, 2)); } else setImportText(await file.text()); } catch (err) { setImportError(err.message || 'Could not read that file.'); } finally { setBusy(false); event.target.value = ''; } }} /></label><label className="city-hub-import-paste">Paste City Hub JSON<textarea value={importText} onChange={event => { setImportText(event.target.value); setImportError(''); }} placeholder={'{\n  "hero": { "title": "IT Company in Delhi" },\n  "intro": { "heading": "Supporting Delhi businesses", "paragraphs": ["..."] }\n}'} /></label>{busy && <p role="status">Reading document…</p>}{importError && <p className="city-hub-import-error" role="alert">{importError}</p>}<footer><a href="/api/admin/seo-pages/template?type=city-hub&format=txt">Download import-ready City Hub template (.txt)</a><div><button type="button" onClick={() => setImportOpen(false)} disabled={busy}>Cancel</button><button type="button" className="city-hub-publish" disabled={busy || !importText.trim()} onClick={applyImport}>Import content</button></div></footer></section></div>}
  </section>;
}
