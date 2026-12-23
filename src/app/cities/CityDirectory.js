'use client';

import Link from 'next/link';
import { useState } from 'react';
import { cityExploreHref } from '@/lib/cityLinks';

const row = 'blueprint-row spotlight-line w-full flex justify-center relative border-b';
const inner = 'spotlight-line w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x';
const corner = 'corner-art absolute -top-14 sm:-top-16 z-0 pointer-events-none h-auto w-[140px] xs:w-[190px] sm:w-[240px] md:w-[300px] lg:w-[360px] xl:w-[400px] 2xl:w-[540px]';

function CityCard({ city, index }) {
  return (
    <article className="PostCard spotlight-line group relative bg-background overflow-hidden outline outline-1 outline-border">
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-[#56e6ef]/25 via-[#6cedf4]/10 to-transparent" />
      <Link href={cityExploreHref(city)} className="relative flex flex-col h-full gap-4 p-3 sm:p-5 lg:p-6 text-textHeading focus-visible:outline-offset-[-3px]">
        <div className="border border-border bg-cardBg aspect-[2/1] rounded-2xl p-1.5 transition-shadow group-hover:shadow-[0_0_20px_rgba(86,230,239,0.18)]">
          <div className="relative h-full overflow-hidden rounded-xl">
            <img src={city.image_url} loading={index < 3 ? 'eager' : 'lazy'} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2">
          <h2 className="text-3xl font-bold leading-tight tracking-tight break-words">{city.name}</h2>
          <p className="font-bodyfont text-sm leading-relaxed text-textDescription line-clamp-2 break-words">{city.description}</p>
        </div>
        <span className="inline-flex max-w-full items-center gap-2 self-start rounded-full border border-border bg-cardBg px-4 py-2 font-bodyfont text-sm font-semibold transition-colors group-hover:bg-navBtnBg group-hover:text-navBtnText">
          <span className="truncate">Explore {city.name}</span>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1"><path d="M4 12h16m-7-7 7 7-7 7" /></svg>
        </span>
      </Link>
    </article>
  );
}

export default function CityDirectory({ cities }) {
  const [query, setQuery] = useState('');
  const matches = cities.filter(city => city.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="relative w-full min-h-[65vh] overflow-hidden bg-background pb-20 font-headingfont text-textHeading">
      <img alt="" className={corner + ' hero-bg-img-1 left-0'} style={{ '--corner-from-x': '-40px' }} src="/HeroLeftCornerBG.svg" />
      <img alt="" className={corner + ' hero-bg-img-2 right-0'} style={{ '--corner-from-x': '40px' }} src="/HeroRightCornerBG.svg" />
      <div className={row + ' border-t'}>
        <div className={inner + ' py-4 sm:px-6 sm:py-8'}>
          <div className="animate-reveal-up flex flex-col gap-1">
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-tight">
              Cities We <span className="bg-headingGradient text-transparent bg-clip-text font-semibold">Serve</span>
            </h1>
            <p className="font-bodyfont text-textDescription text-sm sm:text-lg">Find web development, software and digital marketing services in your city.</p>
          </div>
        </div>
      </div>
      <div className={row}>
        <div className={inner + ' py-3 sm:px-6 sm:py-4'}>
          <div className="relative flex items-center font-bodyfont">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="absolute left-4 h-4 w-4 z-10 text-textDescription"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.34-4.34" /></svg>
            <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search cities" aria-label="Search cities" className="spotlight-line-cardbg w-full h-10 sm:h-12 pl-11 pr-4 rounded-xl border bg-cardBg text-textHeading placeholder:text-textDescription focus:outline-none focus:ring-2 focus:ring-navTextHover text-sm sm:text-base" />
          </div>
        </div>
      </div>
      <div className={row}>
        <div className={inner} aria-live="polite">
          {matches.length ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px overflow-hidden">
              {matches.map((city, index) => <CityCard key={city.id} city={city} index={index} />)}
            </div>
          ) : <p className="py-16 text-center font-bodyfont text-textDescription">{cities.length ? 'No matching cities. Try another name.' : 'More cities are coming soon.'}</p>}
        </div>
      </div>
    </div>
  );
}
