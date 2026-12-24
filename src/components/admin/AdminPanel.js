'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import useServerList from '@/hooks/useServerList';
import ListPagination, {ListSkeleton} from '@/components/data/ListPagination';
import AdminSection from './AdminSection';
import AuroraLogin from './AuroraLogin';
import ManageBlog from './ManageBlog';
import ManageCities from './ManageCities';
import ManageCityHubs from './ManageCityHubs';
import ManageSeo from './ManageSeo';
import ManageEmployees from './ManageEmployees';
import AuditDashboard from './AuditDashboard';
import ManageSitemap from './ManageSitemap';
import ManageSiteContent from './ManageSiteContent';
import './dashboard.css';
import './website-menu.css';

const emptyCounts = { seoPages: 0, blogs: 0, leads: 0, closedLeads: 0 };

export default function AdminPanel({ initiallyAuthenticated, initialSection = 'Overview', seoNew = false }) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated);
  const [counts, setCounts] = useState(emptyCounts);
  const [section, setSection] = useState(initialSection);
  const [loading, setLoading] = useState(initiallyAuthenticated);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [websiteOpen, setWebsiteOpen] = useState(false);
  const leadList=useServerList('/api/admin/leads',{initial:{status:'',sortBy:'created_at',sortOrder:'desc',service:'',source:'',dateFrom:'',dateTo:''},params:{mode:section==='Contacts'?'contacts':''},enabled:authenticated&&(section==='Leads'||section==='Contacts')});
  const leads=leadList.data?.leads||[],visible=leads;
  const search=leadList.query.search,filter=leadList.query.status||'all';
  const setSearch=search=>leadList.setQuery({search}),setFilter=status=>leadList.setQuery({status:status==='all'?'':status});


  useEffect(() => {
    if (!authenticated) return;
    fetch('/api/admin/me', { cache: 'no-store' }).then(async response => ({ response, data: await response.json() })).then(({ response, data }) => {
      if (!response.ok) setAuthenticated(false); else setUser(data.user);
    }).catch(() => setAuthenticated(false));
  }, [authenticated]);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      if (section === 'Overview') {
        const response = await fetch('/api/admin/dashboard', { cache: 'no-store' });
        if (response.status === 401) { setAuthenticated(false); throw new Error('Session expired. Please sign in again.'); }
        const result = await response.json();
        if (!response.ok) throw new Error(result.error);
        setCounts({ ...emptyCounts, ...(result.counts || {}) });
      } else if (section === 'Leads' || section === 'Contacts') {
        leadList.reload();
      }
    } catch (e) { setError(e.message || 'Unable to load admin data.'); }
    finally { setLoading(false); }
  }, [section]);

  useEffect(() => { if (authenticated && section==='Overview') load(); }, [authenticated, section, load]);

  const current = leads.find(lead => lead.id === selected);

  useEffect(() => {
    if (!selected) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = event => { if (event.key === 'Escape') setSelected(null); };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', closeOnEscape);
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', closeOnEscape); };
  }, [selected]);

  function openLeads(status = 'all') {
    setFilter(status); setSearch(''); setSelected(null); setSection('Leads');
  }

  async function logout() {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/session', { method: 'DELETE' });
      if (!response.ok) throw new Error('Could not sign out.');
      setAuthenticated(false); setSelected(null);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function updateStatus(id, status) {
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/admin/leads', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, status }) });
      const data = await response.json();
      if (response.status === 401) setAuthenticated(false);
      if (!response.ok) throw new Error(data.error);
      if (filter!=='all' && filter!==status) setSelected(null);
      leadList.reload();
    } catch (e) { setError(e.message || 'Could not update status.'); }
    finally { setBusy(false); }
  }

  if (!authenticated) return <AuroraLogin initialError={error} />;

  const can = permission => user?.role === 'owner' || user?.permissions?.includes(permission);
  const menu = ['Overview', ...(can('seo') ? ['SEO'] : []), ...(can('blog') ? ['Manage Blog'] : []), ...(can('cities') ? ['Manage Cities', 'City Hubs'] : []), ...(can('sitemap') ? ['Sitemap'] : []), ...(can('leads') ? ['Leads', 'Contacts'] : []), ...(user?.role === 'owner' ? ['Website', 'Employees', 'Audit'] : [])];
  const icons = { 'Manage Cities':'◎', 'City Hubs':'▣', Overview:'⌂', SEO:'◉', 'Manage Blog':'▤', Sitemap:'◇', Leads:'↗', Contacts:'✉', Employees:'♙', Audit:'◷', Website:'⌘' };
  const navigate = item => {
    if (item === 'Manage Cities') return window.location.assign('/admin/cities');
    if (item === 'City Hubs') return window.location.assign('/admin/city-hubs');
    if (item === 'Manage Blog') return window.location.assign('/admin/blog');
    if (item === 'SEO') return window.location.assign('/admin/seo-pages');
    if (window.location.pathname.startsWith('/admin/seo-pages') || ['/admin/blog', '/admin/cities', '/admin/city-hubs'].includes(window.location.pathname)) return window.location.assign('/admin/dashboard?section=' + encodeURIComponent(item));
    if (item === 'Leads') return openLeads('all');
    if (item === 'Contacts') leadList.setQuery({status:'',search:''});
    setSection(item);
  };
  const navItems = menu.map(item => item === 'Website' ? <div key="Website" className="admin-website-menu"><button className={websiteOpen ? 'active' : ''} onClick={() => setWebsiteOpen(value => !value)}><span className="admin-nav-icon">⌘</span>Website <span className="ml-auto">{websiteOpen ? '⌃' : '⌄'}</span></button>{websiteOpen && <div className="admin-website-submenu">{['Home','Services','Products','Projects','Blog','About Us','Testimonials','FAQ','Contact'].map(name => <button key={name} className={section === 'Website · ' + name ? 'active' : ''} onClick={() => setSection('Website · ' + name)}>{name}</button>)}</div>}</div> : <button key={item} className={section === item ? 'active' : ''} aria-current={section === item ? 'page' : undefined} onClick={() => navigate(item)}><span className="admin-nav-icon" aria-hidden="true">{icons[item]}</span>{item === 'Overview' ? 'Dashboard' : item === 'SEO' ? 'Manage SEO Pages' : item}</button>);

  const dashboard = <>
    <div className="admin-intro"><div><p className="admin-kicker">OVERVIEW</p><h1>Dashboard overview</h1><p>Quick access to your website content and enquiries.</p></div><button className="admin-secondary" onClick={load} disabled={loading}>↻ Refresh</button></div>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="admin-dashboard-cards" aria-label="Dashboard totals">
      <button onClick={() => window.location.assign('/admin/seo-pages')}><span>Total SEO Pages</span><strong>{loading ? '—' : counts.seoPages}</strong><small>Open Manage SEO Pages <b>→</b></small></button>
      <button onClick={() => window.location.assign('/admin/blog')}><span>Total Blogs</span><strong>{loading ? '—' : counts.blogs}</strong><small>Open Manage Blog <b>→</b></small></button>
      <button onClick={() => openLeads('all')}><span>All Leads</span><strong>{loading ? '—' : counts.leads}</strong><small>View all enquiries <b>→</b></small></button>
      <button onClick={() => openLeads('closed')}><span>Closed Leads</span><strong>{loading ? '—' : counts.closedLeads}</strong><small>View closed enquiries <b>→</b></small></button>
    </div>
  </>;

  const leadSection = <>
    <div className="admin-intro"><div><p className="admin-kicker">LEADS</p><h1>{filter === 'closed' ? 'Closed leads' : 'Leads'}</h1><p>Manage messages received through your website.</p></div><button className="admin-secondary" onClick={load} disabled={loading}>↻ Refresh</button></div>
    <section className="admin-content admin-leads-content"><div className="admin-toolbar"><div><h2>{filter === 'closed' ? 'Closed enquiries' : 'All enquiries'}</h2><p>Showing {visible.length} of {leadList.pagination.filteredRecords} matching enquiries</p></div><div className="admin-filters"><input aria-label="Search enquiries" placeholder="Search enquiries…" value={search} onChange={e => setSearch(e.target.value)} /><select aria-label="Filter by status" value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All statuses</option><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></div></div>{error && <p className="admin-error" role="alert">{error}</p>}{leadList.error ? <p role="alert">{leadList.error}</p> : leadList.loading ? <ListSkeleton /> : !visible.length ? <p className="admin-empty">No enquiries found.</p> : <div className="admin-list">{visible.map(lead => <button key={lead.id} onClick={() => setSelected(lead.id)} className={`admin-lead ${selected === lead.id ? 'is-active' : ''}`}><span className="admin-avatar">{lead.name.charAt(0).toUpperCase()}</span><span className="admin-lead-info"><strong>{lead.name}</strong><small>{lead.email} · {lead.service || 'General enquiry'}</small></span><span className={`admin-status is-${lead.status}`}>{lead.status}</span><time>{new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeZone: 'Asia/Kolkata' }).format(new Date(lead.created_at))}</time><span aria-hidden="true">↗</span></button>)}</div>}<ListPagination pagination={leadList.pagination} onChange={leadList.setQuery} loading={leadList.loading}/></section>
    {current && <div className="admin-detail-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}><section className="admin-detail admin-detail-modal" role="dialog" aria-modal="true" aria-labelledby="admin-enquiry-title"><div className="admin-detail-top"><div><p className="admin-kicker">ENQUIRY DETAILS</p><h2 id="admin-enquiry-title">{current.name}</h2></div><button onClick={() => setSelected(null)} className="admin-secondary admin-modal-close" aria-label="Close enquiry details">✕</button></div><div className="admin-detail-grid"><div><small>Email</small><a href={`mailto:${current.email}`}>{current.email}</a></div><div><small>Phone</small><span>{current.phone || 'Not provided'}</span></div><div><small>Service</small><span>{current.service || 'Not specified'}</span></div><div><small>Source</small><span>{current.source || 'Website'}</span></div></div>{current.seo_page_slug && <div className="admin-message"><small>SEO page</small><p>{current.seo_page_title} (/{current.seo_page_slug})</p></div>}<div className="admin-message"><small>Message</small><p>{current.message}</p></div><label className="admin-status-control">Status <select value={current.status} disabled={busy} onChange={e => updateStatus(current.id, e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></label></section></div>}
  </>;

  const websiteCategory = ({Home:'Home and shared sections',Services:'Services',Products:'Products',Projects:'Projects',Blog:'Pages','About Us':'Pages',Testimonials:'Home and shared sections',FAQ:'Home and shared sections',Contact:'Pages'})[section.split(' · ')[1]] || 'Home and shared sections';
  return <div className="admin-page"><header className="admin-header"><span className="admin-header-title">Admin workspace</span><div className="admin-profile"><span className="admin-profile-avatar">{user?.name?.[0]?.toUpperCase() || '…'}</span><span>{user?.name || 'Loading…'}</span></div></header><div className="admin-workspace">
    <nav className="admin-nav" aria-label="Admin sections">
      <div className="admin-sidebar-brand">ZENTRIX <small>INFOTECH</small></div>
      <div className="admin-nav-scroll">
        <p className="admin-menu-label">MAIN MENU</p>
        {navItems}
        <button onClick={logout} disabled={busy} className="admin-logout"><span className="admin-nav-icon" aria-hidden="true">↪</span>Log out</button>
      </div>
    </nav>
    <main className="admin-main">{section === 'Overview' ? dashboard : section === 'Leads' ? leadSection : section === 'Sitemap' ? <ManageSitemap /> : section === 'SEO' ? <ManageSeo startNew={seoNew} /> : section === 'Manage Blog' ? <ManageBlog /> : section === 'Manage Cities' ? <ManageCities /> : section === 'City Hubs' ? <ManageCityHubs /> : section.startsWith('Website · ') && user?.role === 'owner' ? <ManageSiteContent key={websiteCategory} initialCategory={websiteCategory} /> : section === 'Employees' && user?.role === 'owner' ? <ManageEmployees /> : section === 'Audit' && user?.role === 'owner' ? <AuditDashboard /> : <AdminSection section={section} leads={leads} loading={leadList.loading} error={leadList.error||error} pagination={leadList.pagination} onPageChange={leadList.setQuery} />}</main></div></div>;
}
