'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import AuroraLogin from './AuroraLogin';
import AdminSection from './AdminSection';
import ManageBlog from './ManageBlog';
import ManageSeo from './ManageSeo';
import './dashboard.css';

export default function AdminPanel({ initiallyAuthenticated, initialSection = 'Overview', seoNew = false }) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated);
  const [leads, setLeads] = useState([]);
  const [section, setSection] = useState(initialSection);
  const [loading, setLoading] = useState(initiallyAuthenticated);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const response = await fetch('/api/admin/leads', { cache: 'no-store' });
      const result = await response.json();
      if (response.status === 401) { setAuthenticated(false); throw new Error('Session expired. Please sign in again.'); }
      if (!response.ok) throw new Error(result.error);
      setLeads(result.leads);
    } catch (e) { setError(e.message || 'Unable to load enquiries.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (authenticated) load(); }, [authenticated, load]);
  const visible = useMemo(() => leads.filter(lead => (filter === 'all' || lead.status === filter) && [lead.name, lead.email, lead.phone, lead.service, lead.message].some(value => String(value || '').toLowerCase().includes(search.toLowerCase()))), [leads, search, filter]);
  const current = leads.find(lead => lead.id === selected);
  async function logout() {
    setBusy(true); setError('');
    try { const response = await fetch('/api/admin/session', { method: 'DELETE' }); if (!response.ok) throw new Error('Could not sign out.'); setAuthenticated(false); setLeads([]); setSelected(null); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  }
  async function updateStatus(id, status) {
    setBusy(true); setError('');
    try { const response = await fetch('/api/admin/leads', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) }); const data = await response.json(); if (response.status === 401) setAuthenticated(false); if (!response.ok) throw new Error(data.error); setLeads(items => items.map(item => item.id === id ? { ...item, status } : item)); }
    catch (e) { setError(e.message || 'Could not update status.'); } finally { setBusy(false); }
  }
  if (!authenticated) return <AuroraLogin initialError={error} />;
  return <div className="admin-page"><header className="admin-header"><span className="admin-header-title">Admin workspace</span><div className="admin-profile"><span className="admin-profile-avatar">A</span><span>Administrator</span></div></header><div className="admin-workspace"><nav className="admin-nav" aria-label="Admin sections"><div className="admin-sidebar-brand">ZENTRIX <small>INFOTECH</small></div><p className="admin-menu-label">MAIN MENU</p>{['Overview','SEO','Manage Blog','Sitemap','Leads','Contacts','User Section'].map(item => <button key={item} className={section === item ? 'active' : ''} aria-current={section === item ? 'page' : undefined} onClick={() => item === 'Manage Blog' ? window.location.assign('/admin/blog') : item === 'SEO' ? window.location.assign('/admin/seo-pages') : (window.location.pathname.startsWith('/admin/seo-pages') || window.location.pathname === '/admin/blog' ? window.location.assign('/admin/dashboard?section=' + encodeURIComponent(item)) : setSection(item))}><span className="admin-nav-icon" aria-hidden="true">{({Overview:'⌂',SEO:'◉','Manage Blog':'▤',Sitemap:'◇',Leads:'↗',Contacts:'✉','User Section':'♙'})[item]}</span>{item === 'Overview' ? 'Dashboard' : item === 'SEO' ? 'Manage SEO Pages' : item}</button>)}<button onClick={logout} disabled={busy} className="admin-logout"><span className="admin-nav-icon" aria-hidden="true">↪</span>Log out</button></nav><main className="admin-main">{(section === 'Overview' || section === 'Leads') ? <><div className="admin-intro"><div><p className="admin-kicker">{section.toUpperCase()}</p><h1>{section === 'Overview' ? 'Dashboard overview' : 'Leads'}</h1><p>Manage messages received through your website.</p></div><button className="admin-secondary" onClick={load} disabled={loading}>↻ Refresh</button></div><div className="admin-stats">{[['Total', leads.length], ['New', leads.filter(l => l.status === 'new').length], ['Contacted', leads.filter(l => l.status === 'contacted').length], ['Closed', leads.filter(l => l.status === 'closed').length]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div><section className="admin-content"><div className="admin-toolbar"><div><h2>All enquiries</h2><p>Showing {visible.length} of {leads.length} loaded enquiries</p></div><div className="admin-filters"><input aria-label="Search enquiries" placeholder="Search enquiries…" value={search} onChange={e => setSearch(e.target.value)} /><select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></div></div>{error && <p className="admin-error" role="alert">{error}</p>}{loading ? <p className="admin-empty">Loading enquiries…</p> : !visible.length ? <p className="admin-empty">No enquiries found.</p> : <div className="admin-list">{visible.map(lead => <button key={lead.id} onClick={() => setSelected(lead.id)} className={`admin-lead ${selected === lead.id ? 'is-active' : ''}`}><span className="admin-avatar">{lead.name.charAt(0).toUpperCase()}</span><span className="admin-lead-info"><strong>{lead.name}</strong><small>{lead.email} · {lead.service || 'General enquiry'}</small></span><span className={`admin-status is-${lead.status}`}>{lead.status}</span><time>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(lead.created_at))}</time><span aria-hidden="true">↗</span></button>)}</div>}</section>{current && <section className="admin-detail"><div className="admin-detail-top"><div><p className="admin-kicker">ENQUIRY DETAILS</p><h2>{current.name}</h2></div><button onClick={() => setSelected(null)} className="admin-secondary" aria-label="Close enquiry details">✕</button></div><div className="admin-detail-grid"><div><small>Email</small><a href={`mailto:${current.email}`}>{current.email}</a></div><div><small>Phone</small><span>{current.phone || 'Not provided'}</span></div><div><small>Service</small><span>{current.service || 'Not specified'}</span></div><div><small>Source</small><span>{current.source || 'Website'}</span></div></div>{current.seo_page_slug && <div className="admin-message"><small>SEO page</small><p>{current.seo_page_title} (/{current.seo_page_slug})</p></div>}<div className="admin-message"><small>Message</small><p>{current.message}</p></div><label className="admin-status-control">Status <select value={current.status} disabled={busy} onChange={e => updateStatus(current.id, e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></label></section>}</> : section === 'SEO' ? <ManageSeo startNew={seoNew} /> : section === 'Manage Blog' ? <ManageBlog /> : <AdminSection section={section} leads={leads} loading={loading} error={error} />}</main></div></div>;
}
