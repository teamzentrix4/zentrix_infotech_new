'use client';

import { useEffect, useState } from 'react';

// Featured Instagram profiles for the social media optimization showcase.
const INSTAGRAM_PROFILES = [
  {
    handle: '@oracleeyehospital',
    name: 'Oracle Eye Hospital',
    niche: 'Optometrist · Moradabad',
    logo: '/images/instagram/oracle-eye-hospital-logo.jpeg',
    accent: 'from-rose-500 via-pink-500 to-orange-400',
    growth: '+109%',
    growthLabel: 'Organic reach',
    followers: '28.2K',
    postCount: '795',
    reach: '249K',
    href: 'https://www.instagram.com/oracleeyehospital?fqnt=MXA0NXNtMTIwdmxvNg==',
    topics: ['Healthy vision', 'Eye care tips', 'See clearly'],
  },
  {
    handle: '@dr.priyanka.gynae',
    name: 'Dr. Priyanka Pachauri',
    niche: 'Senior Consultant · Gynaecology',
    logo: '/images/instagram/dr-priyanka-logo.png',
    accent: 'from-teal-500 via-teal-500 to-sky-400',
    growth: '+112%',
    growthLabel: 'Engagement rate',
    followers: '26.7K',
    postCount: '246',
    reach: '374K',
    href: 'https://www.instagram.com/dr.priyanka.gynae?cnvx=MWlsbnExM3gzY3FsNQ==',
    topics: ['Women’s wellness', 'Expert advice', 'Every stage'],
  },
    {
    handle: '@jigyasa_hospital',
    name: 'Jigyasa Hospital',
    niche: 'Healthcare · Moradabad',
    logo: '/images/instagram/jigyasa-hospital-logo.png',
    accent: 'from-cyan-500 via-teal-500 to-emerald-400',
    growth: '+68%',
    growthLabel: 'Profile visits',
    followers: '6,934',
    postCount: '372',
    reach: '86K',
    href: 'https://www.instagram.com/jigyasa_hospital?knvt=MzVrN3htcGFqOGto',
    topics: ['Care that matters', 'Health tips', 'Here for you'],
  },
  {
    handle: '@psdecorindia',
    name: 'PS Decor India',
    niche: 'Interior design · India',
    initials: 'PS',
    logo: '/images/instagram/ps-decor-india-logo.png',
    accent: 'from-amber-400 via-orange-500 to-rose-500',
    growth: '—',
    growthLabel: 'Profile growth',
    followers: '—',
    postCount: '—',
    reach: '—',
    href: 'https://www.instagram.com/psdecorindia?evlk=aHVocmZxb2MxZGt3',
    topics: ['Interior design', 'Spaces that inspire', 'Design details'],
  },
  {
    handle: '@jeevanjyoti_hospital_',
    name: 'Jeevan Jyoti Hospital',
    niche: 'Healthcare · Moradabad',
    initials: 'JJ',
    logo: '/images/instagram/jeevan-jyoti-hospital-logo.webp',
    accent: 'from-emerald-400 via-teal-500 to-cyan-400',
    growth: '—',
    growthLabel: 'Profile growth',
    followers: '—',
    postCount: '—',
    reach: '—',
    href: 'https://www.instagram.com/jeevanjyoti_hospital_?cnvx=MW5sbGRzODVva282Mg==',
    topics: ['Compassionate care', 'Health services', 'Family wellness'],
  },
  {
    handle: '@alluringglimpsesstudio',
    name: 'Alluring Glimpses Studio',
    niche: 'Creative studio · Moradabad',
    initials: 'AG',
    logo: '/images/instagram/alluring-glimpses-logo.jpg',
    accent: 'from-violet-500 via-fuchsia-500 to-pink-400',
    growth: '—',
    growthLabel: 'Profile growth',
    followers: '—',
    postCount: '—',
    reach: '—',
    href: 'https://www.instagram.com/alluringglimpsesstudio?bqrl=emlqNHNnY2pzbzkw',
    topics: ['Creative direction', 'Visual stories', 'Brand moments'],
  },
];

function ProfileAvatar({ profile, compact = false }) {
  return (
    <span className={`block shrink-0 rounded-full bg-gradient-to-br p-[2px] ${profile.accent} ${compact ? 'h-10 w-10' : 'h-11 w-11'}`}>
      {profile.logo ? <img src={profile.logo} alt={`${profile.name} logo`} className="h-full w-full rounded-full bg-white object-contain p-[2px]" /> : <span className="grid h-full w-full place-items-center rounded-full bg-cardBg text-[10px] font-black text-textHeading">{profile.initials}</span>}
    </span>
  );
}

function InstagramIcon({ className = 'w-4 h-4' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".8" fill="currentColor" stroke="none" /></svg>;
}

export default function InstagramProfileShowcase() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer;
    const update = () => {
      window.clearInterval(timer);
      if (!motion.matches) {
        timer = window.setInterval(() => setActive((current) => (current + 1) % INSTAGRAM_PROFILES.length), 4200);
      }
    };
    update();
    motion.addEventListener('change', update);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener('change', update);
    };
  }, []);

  return (
    <section aria-labelledby="instagram-showcase-heading" className="w-full overflow-hidden">
      <div className="flex flex-col gap-6 sm:gap-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navTextHover font-headingfont">Instagram Growth Showcase</p>
            <h2 id="instagram-showcase-heading" className="mt-1 text-2xl font-bold tracking-tight text-textHeading sm:text-4xl font-headingfont">Profiles made to stop the scroll.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-textDescription sm:text-base font-bodyfont">A social presence that feels cohesive in the feed, memorable in the mind, and measurable in the metrics.</p>
          </div>
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-cardBg px-3 py-2 text-xs font-semibold text-textDescription font-bodyfont">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Active growth campaigns
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.35fr)] lg:gap-6">
          <div className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-cardBg p-2 sm:p-3">
            {INSTAGRAM_PROFILES.map((profile, index) => (
              <a key={profile.handle} href={profile.href} target="_blank" rel="noreferrer" onMouseEnter={() => setActive(index)} onFocus={() => setActive(index)} className={`group flex items-center gap-3 rounded-xl p-3 text-left transition-all duration-300 ${active === index ? 'bg-background shadow-sm ring-1 ring-[#56e6ef]/50' : 'hover:bg-background/70'}`} aria-label={`Open ${profile.name} on Instagram`}>
                <ProfileAvatar profile={profile} />
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold text-textHeading font-headingfont">{profile.name}</span><span className="block truncate text-xs text-textDescription font-bodyfont">{profile.handle} · {profile.niche}</span></span>
                <InstagramIcon className={`h-4 w-4 shrink-0 transition-colors ${active === index ? 'text-navTextHover' : 'text-textDescription group-hover:text-navTextHover'}`} />
              </a>
            ))}
            <p className="px-3 pb-2 pt-1 text-[11px] leading-relaxed text-textDescription font-bodyfont">Tap a profile to preview the campaign identity.</p>
          </div>

          <div className="relative min-w-0 overflow-hidden rounded-2xl border border-border bg-[#0b1313] p-4 pb-10 sm:p-6 sm:pb-10">
            <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[#56e6ef]/30 blur-3xl" />
            <div className="absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-pink-500/20 blur-3xl" />
            <div className="relative mx-auto grid w-full max-w-[520px]">
              {INSTAGRAM_PROFILES.map((profile, index) => {
                const isActive = active === index;
                return (
                  <a key={profile.handle} href={profile.href} target="_blank" rel="noreferrer" aria-label={`Open ${profile.name} on Instagram`} tabIndex={isActive ? 0 : -1} className={`col-start-1 row-start-1 min-w-0 w-full cursor-pointer rounded-[1.8rem] border border-white/15 bg-[#131d1e]/95 p-4 text-white shadow-2xl transition-all duration-700 hover:border-white/40 sm:p-5 ${isActive ? 'translate-x-0 scale-100 opacity-100 z-20' : index < active ? '-translate-x-8 scale-95 opacity-0 z-0 pointer-events-none' : 'translate-x-8 scale-95 opacity-0 z-0 pointer-events-none'}`}>
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div className="flex items-center gap-2.5"><ProfileAvatar profile={profile} compact /><div><p className="text-sm font-bold">{profile.name}</p><p className="text-[11px] text-white/55">{profile.handle}</p></div></div>
                      <InstagramIcon className="h-5 w-5 text-white/80" />
                    </div>
                    <div className="grid grid-cols-3 gap-2 py-3 text-center"><div><p className="text-sm font-bold">{profile.postCount}</p><p className="text-[10px] text-white/50">posts</p></div><div><p className="text-sm font-bold">{profile.followers}</p><p className="text-[10px] text-white/50">followers</p></div><div><p className="text-sm font-bold text-[#a6f4f9]">{profile.growth}</p><p className="text-[10px] text-white/50">growth</p></div></div>
                    <div aria-hidden="true" className="relative flex h-48 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0d191a] sm:h-56">
                      <div className={`absolute h-32 w-32 rounded-full bg-gradient-to-br ${profile.accent} opacity-30 blur-3xl animate-pulse`} />
                      <div className="absolute h-32 w-32 rounded-full border border-white/10" />
                      <div className="absolute h-24 w-24 rounded-full border border-white/15" />
                      <div className={`relative grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br ${profile.accent} shadow-[0_0_35px_rgba(86,230,239,0.3)]`}><InstagramIcon className="h-8 w-8 text-white" /></div>
                      <div className="absolute left-[15%] top-[22%] flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#202f30] text-pink-400 animate-bounce" style={{ animationDuration: '3s' }}><span className="text-lg">♥</span></div>
                      <div className="absolute right-[14%] top-[25%] flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-[#202f30] text-teal-300 animate-bounce" style={{ animationDuration: '3.5s', animationDelay: '.4s' }}><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 17l6-6 4 4 7-8"/><path d="M15 7h5v5"/></svg></div>
                      <div className="absolute bottom-[17%] right-[23%] flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-[#202f30] text-cyan-300 animate-pulse"><svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4 8.5 8.5 0 0 1 17 0Z"/></svg></div>
                    </div>
                    <div className="mt-3 rounded-xl border border-white/10 bg-white/[.06] px-3 py-2"><p className="text-[10px] uppercase tracking-wider text-white/45">Campaign highlight</p><p className="mt-0.5 text-xs font-semibold">{profile.growth} {profile.growthLabel.toLowerCase()} this quarter</p></div>
                  </a>
                );
              })}
            </div>
            <div className="absolute bottom-4 left-0 right-0 z-30 flex justify-center gap-1.5">{INSTAGRAM_PROFILES.map((profile, index) => <button key={profile.handle} aria-label={`Show ${profile.name}`} onClick={() => setActive(index)} className={`h-1.5 rounded-full transition-all ${active === index ? 'w-6 bg-white' : 'w-1.5 bg-white/35 hover:bg-white/70'}`} />)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
