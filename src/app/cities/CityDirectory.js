'use client';

import Link from 'next/link';
import useServerList from '@/hooks/useServerList';
import ListPagination, { ListSkeleton } from '@/components/data/ListPagination';

import { cityExploreHref } from '@/lib/cityLinks';
import './cities.css';

function LocationIcon() {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="3" /></svg>;
}

function CitySkyline() {
  return (
    <svg className="cities-skyline" viewBox="0 0 600 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cities-sky" x2="0" y2="1"><stop stopColor="#1a4558" /><stop offset="1" stopColor="#74b8b5" /></linearGradient>
        <linearGradient id="cities-ground" x2="0" y2="1"><stop stopColor="#204344" /><stop offset="1" stopColor="#10272d" /></linearGradient>
      </defs>
      <path fill="url(#cities-sky)" d="M0 0h600v420H0z" />
      <path d="M-20 102c130-28 170 40 300-10m60 56c120-28 150-6 280-20" fill="none" stroke="#d8c996" strokeOpacity=".3" strokeWidth="6" />
      <circle cx="535" cy="88" r="47" fill="#e4c38a" />
      <g fill="#284d55"><path d="M0 233h35v80H0zm45-49h38v129H45zm48 71h28v58H93zm355-42h34v100h-34zm44 36h35v64h-35zm47-51h43v115h-43zm-325 7h40v108h-40z" /></g>
      <g fill="#306274" stroke="#8dced0" strokeWidth="3">
        <path d="M127 312V157l48-37 42 32v160Z" /><path d="M232 312V114l44-37 47 38v197Z" /><path d="M338 312V180l44-26 40 24v134Z" />
      </g>
      <g stroke="#8dced0" strokeWidth="3" opacity=".65"><path d="M143 175v125m19-141v141m20-153v153m18-132v132m49-172v172m19-188v188m19-190v190m19-174v174m49-103v103m21-119v119m20-115v115" /></g>
      <path d="M0 319c140-19 227 24 600 0v101H0Z" fill="url(#cities-ground)" />
      <path d="M0 375c205-25 350 32 600 3" fill="none" stroke="#60958d" strokeOpacity=".4" strokeWidth="2" />
      {[30, 105, 176, 249, 321, 391, 466, 553].map((x, i) => <g key={x}><circle cx={x} cy={319 + (i % 2) * 7} r={18 + i % 4} fill="#173e3e" /><circle cx={x - 7} cy={312 + (i % 2) * 7} r="10" fill="#285750" /></g>)}
    </svg>
  );
}

function CityCard({ city, index }) {
  return (
    <article className="cities-card">
      <Link href={cityExploreHref(city)} className="cities-card-link" aria-label={'Explore ' + city.name}>
        <div className="cities-card-image"><img src={city.image_url} loading={index < 2 ? 'eager' : 'lazy'} alt="" width="800" height="420" /></div>
        <div className="cities-card-body">
          <p className="cities-region"><LocationIcon />{city.region}</p>
          <h3>{city.name}</h3>
          <p className="cities-description">{city.description}</p>
          <div className="cities-card-footer">
            <span className="cities-explore">Explore city <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg></span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function CityDirectory({ seed }) {
  const list=useServerList('/api/cities',{initial:{limit:12,sortBy:'id',sortOrder:'asc',city:'',state:''},seed,syncUrl:true});
  const query=list.query.search, term=query.trim(), matches=list.data?.cities||[];
  const setQuery=search=>list.setQuery({search});
  return (
    <div className="cities-directory">
      <div className="cities-container">
        <section className="cities-hero" aria-labelledby="cities-title">
          <div className="cities-hero-copy">
            <p className="cities-eyebrow">Our service network</p>
            <h1 id="cities-title">Cities we <span>serve.</span></h1>
            <p className="cities-hero-description">Local understanding. Digital expertise. Explore the cities where Zentrix helps businesses build their online presence.</p>
          </div>
          <div className="cities-hero-art"><CitySkyline /><span className="cities-network">India · Service network</span></div>
        </section>
        <section className="cities-results" aria-labelledby="cities-explore-title">
          <div className="cities-toolbar">
            <div><h2 id="cities-explore-title">Explore cities</h2><p role="status">{term ? `${list.pagination.filteredRecords} of ${list.pagination.totalRecords}` : list.pagination.totalRecords} service {list.pagination.totalRecords === 1 ? 'location' : 'locations'}</p></div>
            <div className="cities-search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
              <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search cities or states" aria-label="Search cities or states" />
            </div>
          </div>
          {list.loading ? <ListSkeleton /> : list.error ? <div role="alert" className="cities-empty">{list.error}<button onClick={list.reload}>Retry</button></div> : matches.length ? <div className="cities-grid">{matches.map((city, index) => <CityCard key={city.id} city={city} index={index} />)}</div> : <div className="cities-empty"><h3>{list.pagination.totalRecords ? 'No cities found' : 'More cities are coming soon'}</h3><p>{list.pagination.totalRecords ? 'Try another city or state name.' : 'Check back for new service locations.'}</p>{term && <button type="button" onClick={() => setQuery('')}>Clear search</button>}</div>}
          <ListPagination pagination={list.pagination} onChange={list.setQuery} loading={list.loading} sizes={[12,20,50,100]} />
        </section>
      </div>
    </div>
  );
}
