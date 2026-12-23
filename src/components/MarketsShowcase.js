const defaultNationalMarkets = [
  'Moradabad',
  'Delhi',
  'Hyderabad',
  'Gujarat',
  'Maharashtra',
  'Noida',
  'Lucknow',
  'Bareilly',
  'Varanasi',
  'Patna',
];

const defaultInternationalMarkets = ['Dubai', 'United Kingdom'];

function MarketCard({ title, icon, markets }) {
  return (
    <article className="rounded-2xl border border-[#dedede] bg-white p-5 sm:p-7">
      <h3 className="flex items-center gap-3 text-xl font-bold sm:text-2xl"><span aria-hidden="true">{icon}</span>{title}</h3>
      <ul className="mt-4 list-disc space-y-2 pl-7 text-base leading-relaxed sm:text-xl">
        {markets.map(market => <li key={market}>{market}</li>)}
      </ul>
    </article>
  );
}

export default function MarketsShowcase({ nationalMarkets = defaultNationalMarkets, internationalMarkets = defaultInternationalMarkets }) {
  return (
    <section aria-label="Markets we serve" className="mx-auto w-11/12 max-w-[1280px] rounded-3xl border border-[#ddd] bg-white p-4 font-bodyfont text-[#111] sm:p-7">
      <div className="relative overflow-hidden rounded-2xl bg-[#061628] sm:rounded-3xl">
        <img src="/images/markets-world.svg" alt="World map showing international connections from India" width="1080" height="450" loading="lazy" className="block h-auto w-full" />
        <img src="/images/market-connections.svg" alt="" width="1080" height="450" loading="lazy" className="pointer-events-none absolute inset-0 h-full w-full" />
        <span aria-hidden="true" className="absolute left-[71.89%] top-[35.47%] h-3 w-3 -translate-x-1/2 -translate-y-1/2">
          <span className="block h-full w-full rounded-full border border-amber-100 motion-safe:animate-ping" />
        </span>
      </div>
      <h2 className="my-6 text-center text-2xl font-bold leading-tight sm:my-8 sm:text-4xl">Based in India. Serving Businesses Worldwide.</h2>
      <div className="grid gap-4 md:grid-cols-2 md:gap-6">
        <MarketCard title="National Markets" icon="🇮🇳" markets={nationalMarkets} />
        <MarketCard title="International Markets" icon="🌐" markets={internationalMarkets} />
      </div>
    </section>
  );
}
