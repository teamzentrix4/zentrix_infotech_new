'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import useServerList from '@/hooks/useServerList';
import ListPagination from '@/components/data/ListPagination';
import { homeFaqs } from '@/lib/homeFaqs';
import { cityExploreHref } from '@/lib/cityLinks';
import './cities.css';

const popularNames = ['Noida', 'Gurgaon', 'Ghaziabad', 'Faridabad', 'Jaipur', 'Lucknow', 'Chandigarh', 'Pune', 'Bangalore', 'Hyderabad', 'Ahmedabad', 'Kolkata'];
const processSteps = [
  ['Free audit', 'Share your website and city. We review your SEO, Google Business Profile, ads and competitors.'],
  ['City-focused plan', 'We find what people in your city search for and plan pages, campaigns and content around it.'],
  ['Execution', 'Our team handles SEO, local listings, ads, content and website improvements.'],
  ['Monthly reports', 'Track rankings, traffic, calls and leads with regular reports and WhatsApp updates.'],
];
const services = ['SEO', 'Local SEO', 'Google Ads (PPC)', 'Social Media Marketing', 'Content Marketing', 'Website Development', 'Shopify SEO', 'WhatsApp Marketing'];
function PinIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>; }
function SearchIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>; }

export default function CityDirectory({ seed }) {
  const list = useServerList('/api/cities', { initial: { limit: 100, sortBy: 'id', sortOrder: 'asc', city: '', state: '' }, seed, syncUrl: true });
  const query = list.query.search, term = query.trim(), cities = list.data?.cities || [];
  const [selectedRegion, setSelectedRegion] = useState('');
  const [selectedPopularCity, setSelectedPopularCity] = useState(null);
  const regions = useMemo(() => cities.reduce((result, city) => { const region = city.region || 'Other locations'; (result[region] ||= []).push(city); return result; }, {}), [cities]);
  const regionNames = Object.keys(regions).sort((a, b) => a.localeCompare(b));
  const popular = popularNames.map(name => cities.find(city => city.name.toLowerCase() === name.toLowerCase())).filter(Boolean).slice(0, 12);
  const setQuery = search => list.setQuery({ search });

  return <div className="cities-directory">
    <section className="cities-hero"><div className="cities-wrap">
      <nav className="cities-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>›</span><span>Cities We Serve</span></nav>
      <p className="cities-eyebrow">LOCAL EXPERTISE · INDIA-WIDE DELIVERY</p>
      <h1>Digital Marketing &amp; Technology Services Across India</h1>
      <p className="cities-hero-copy">From our Moradabad team, we help businesses across India get discovered locally, attract better leads and build the websites, software and campaigns that support lasting growth.</p>
      <label className="cities-hero-search"><SearchIcon/><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search your city, e.g. Jaipur" aria-label="Search your city"/></label>
      <div className="cities-proof"><span>07+ years</span><span>{list.pagination.totalRecords}+ cities</span><span>{regionNames.length} states</span><span>Digital specialists</span><span>AI-powered workflow</span></div>
      <div className="cities-hero-actions"><a className="cities-button cities-button-orange" href="/contact">Get a Free Audit</a></div>
    </div></section>

    <section className="cities-intro cities-wrap"><p>Find your city below to see how we support businesses with SEO, local SEO, Google Ads, social media and website development. We work online with clients across India and keep the process clear with regular updates.</p></section>

    <section className="cities-popular cities-wrap"><div className="cities-section-heading"><h2>Popular Cities</h2><p>The cities where businesses most often ask us for SEO and lead generation.</p></div>
      {list.loading ? <div className="cities-loading">Loading city pages…</div> : list.error ? <div className="cities-empty" role="alert">{list.error}<button type="button" onClick={list.reload}>Retry</button></div> : <div className="cities-popular-grid">{(popular.length ? popular : cities.slice(0, 12)).map(city => <Link className={`cities-popular-card ${selectedPopularCity === city.id ? 'is-highlight' : ''}`} onClick={() => setSelectedPopularCity(city.id)} href={cityExploreHref(city)} key={city.id}><PinIcon/><strong>{city.name}</strong><span>{city.region}</span></Link>)}</div>}
    </section>

    <section className="cities-all"><div className="cities-wrap"><div className="cities-section-heading"><h2>All Cities by State</h2><p>Choose your state, then your city. Each page explains our services for businesses in that city.</p></div>
      <div className="cities-state-tabs" aria-label="Filter cities by state"><button className={!selectedRegion ? 'is-active' : ''} onClick={() => setSelectedRegion('')}>All states</button>{regionNames.map(region => <button key={region} className={selectedRegion === region ? 'is-active' : ''} onClick={() => setSelectedRegion(selectedRegion === region ? '' : region)}>{region}</button>)}</div>
      {list.loading ? <div className="cities-loading">Loading city pages…</div> : list.error ? null : cities.length ? <div className="cities-state-grid">{regionNames.filter(region => !selectedRegion || selectedRegion === region).map((region, index) => <article className="cities-state-card" key={region}><header><h3>{region}</h3><span>{regions[region].length} {regions[region].length === 1 ? 'city' : 'cities'}</span></header><div className="cities-state-links">{index === 0 && <button type="button" className="cities-state-all" onClick={() => setSelectedRegion(region)}>All of {region}</button>}{regions[region].map(city => <Link href={cityExploreHref(city)} key={city.id}>{city.name}</Link>)}</div></article>)}</div> : <div className="cities-empty"><h3>{term ? 'No cities found' : 'More cities are coming soon'}</h3><p>{term ? 'Try another city or state name.' : 'Check back for new service locations.'}</p>{term && <button type="button" onClick={() => setQuery('')}>Clear search</button>}</div>}
      {!list.loading && !list.error && <ListPagination pagination={list.pagination} onChange={list.setQuery} loading={list.loading} sizes={[20,50,100]}/>}
    </div></section>

    <section className="cities-process"><div className="cities-wrap"><div className="cities-section-heading"><h2>How We Work With Businesses Across India</h2><p>You do not need to visit our office. The whole process runs online and stays transparent.</p></div><div className="cities-process-grid">{processSteps.map(([heading, description], index) => <article key={heading}><span>{index + 1}</span><h3>{heading}</h3><p>{description}</p></article>)}</div></div></section>

    <section className="cities-services cities-wrap"><h2>Our Services, Available in Every City</h2><div>{services.map(service => <span key={service}>{service}</span>)}</div></section>

    <section className="cities-faq cities-wrap"><p className="cities-faq-kicker">FAQs</p><h2>Frequently Asked Questions</h2><p className="cities-faq-intro">Common questions about what we build, how we work, and what it costs.</p><div className="cities-faq-grid">{homeFaqs.map(({ q: question, a: answer }) => <details key={question}><summary>{question}<span aria-hidden="true">+</span></summary><p>{answer}</p></details>)}</div></section>
  </div>;
}
