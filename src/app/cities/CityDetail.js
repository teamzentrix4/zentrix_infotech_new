import Link from 'next/link';

export default function CityDetail({ city }) {
  return (
    <article className="blueprint-row spotlight-line flex justify-center border-y bg-background text-textHeading">
      <div className="spotlight-line w-11/12 md:w-10/12 max-w-[1200px] sm:border-x p-4 sm:p-10">
        <Link href="/cities" className="font-bodyfont text-sm text-textDescription hover:underline">← All cities</Link>
        <div className="grid items-center gap-8 py-12 lg:grid-cols-2">
          <div>
            <h1 className="font-headingfont text-4xl sm:text-6xl font-bold leading-tight">Our services in <span className="bg-headingGradient bg-clip-text text-transparent">{city.name}</span></h1>
            <p className="my-6 font-bodyfont text-lg text-textDescription break-words">{city.description}</p>
            <div className="flex flex-wrap gap-3 font-bodyfont text-sm font-semibold">
              <Link href="/contact" className="rounded-xl px-5 py-3 bg-navBtnBg text-navBtnText">Get in touch</Link>
              <Link href="/services" className="rounded-xl px-5 py-3 border border-border bg-cardBg">Explore services →</Link>
            </div>
          </div>
          <img src={city.image_url} alt={city.name} className="w-full aspect-[2/1] object-cover rounded-2xl border border-border" />
        </div>
      </div>
    </article>
  );
}
