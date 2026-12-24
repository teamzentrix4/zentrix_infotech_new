import ListPagination, {ListSkeleton} from '@/components/data/ListPagination';

export default function AdminSection({ section, leads, loading, error, pagination, onPageChange }) {
  const contacts = leads;
  const pages = [['Home', '/'], ['About', '/about'], ['Services', '/services'], ['Blog', '/blog'], ['Contact', '/contact'], ['SEO service', '/services/digital-marketing/seo']];
  return <section className="admin-section">
    <p className="admin-kicker">ADMIN WORKSPACE</p><h1>{section}</h1>
    {section === 'SEO' && <><p>Quick access to the website and its search files.</p><div className="admin-section-grid"><a href="/" target="_blank" rel="noreferrer"><strong>View website ↗</strong><span>Check the live website.</span></a><a href="/robots.txt" target="_blank" rel="noreferrer"><strong>Robots file ↗</strong><span>Review crawler instructions, if configured.</span></a><a href="/sitemap.xml" target="_blank" rel="noreferrer"><strong>XML sitemap ↗</strong><span>Check the sitemap, if configured.</span></a></div><p className="admin-section-note">SEO editing and search analytics are not connected here.</p></>}
    {section === 'Sitemap' && <><p>Quick links to main website pages.</p><div className="admin-section-list">{pages.map(([label, url]) => <a key={url} href={url} target="_blank" rel="noreferrer"><span><strong>{label}</strong><small>{url}</small></span><b>↗</b></a>)}</div><p className="admin-section-note">This is a page directory, not an editable XML sitemap.</p></>}
    {section === 'Contacts' && <><p>Contacts collected from website enquiries, deduplicated by email.</p>{error && <p className="admin-error" role="alert">{error}</p>}{loading ? <ListSkeleton /> : <div className="admin-section-list">{contacts.length ? contacts.map(contact => <a key={contact.email} href={'mailto:' + contact.email}><span><strong>{contact.name}</strong><small>{contact.email}{contact.phone ? ' · ' + contact.phone : ''}</small></span><b>✉</b></a>) : <p>No contacts found.</p>}</div>}<ListPagination pagination={pagination} onChange={onPageChange} loading={loading}/></>}
    {section === 'User Section' && <><p>Manage your current admin session.</p><div className="admin-section-grid"><div><strong>Administrator</strong><span>Signed in to the admin workspace</span></div></div><p className="admin-section-note">Additional user accounts and roles are not configured.</p></>}
  </section>;
}
