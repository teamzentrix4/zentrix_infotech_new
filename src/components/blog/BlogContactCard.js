import Link from 'next/link';

const details = [
  { label: 'Call us', value: '+91 72488 00839', href: 'tel:+917248800839', path: 'M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.99.37 1.96.72 2.9a2 2 0 0 1-.45 2.11L8.11 10a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.94.35 1.91.59 2.9.72A2 2 0 0 1 22 16.92Z' },
  { label: 'Email us', value: 'info@zentrixinfotech.com', href: 'mailto:info@zentrixinfotech.com', path: 'M3 5h18v14H3z M3 6l9 7 9-7' },
  { label: 'Our website', value: 'zentrixinfotech.com', href: '/', path: 'M3 4h18v16H3z M3 9h18 M7 6.5h.01 M10 6.5h.01' },
  { label: 'Moradabad office', value: '12/11, Buddhi Vihar Phase 2, Moradabad, Uttar Pradesh 244103', path: 'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0' },
];

export default function BlogContactCard() {
  return (
    <section aria-label="Contact Zentrix Infotech" className="my-8 w-full min-w-0 rounded-2xl border border-border bg-cardBg p-5 font-bodyfont sm:my-10 sm:p-7">
      <div className="mb-5 border-b border-border pb-5">
        <p className="m-0 text-xs font-bold uppercase tracking-[0.16em] text-navTextHover">Let's talk about your business</p>
        <h4 className="mb-0 mt-2 font-headingfont text-2xl font-bold leading-tight tracking-tight text-textHeading sm:text-3xl">Zentrix Infotech</h4>
      </div>
      <dl className="m-0 grid gap-4">
        {details.map(({ label, value, href, path }) => (
          <div key={label} className="flex min-w-0 items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border bg-background text-navTextHover">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true"><path d={path} /></svg>
            </span>
            <div className="min-w-0 flex-1">
              <dt className="text-xs font-semibold text-textDescription">{label}</dt>
              <dd className="m-0 mt-1 text-sm leading-relaxed text-textHeading sm:text-base">
                {href ? <Link href={href} className="[overflow-wrap:anywhere] text-textHeading no-underline transition-colors hover:text-navTextHover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navTextHover">{value}</Link> : value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="mt-6 border-t border-border pt-5">
        <p className="m-0 text-sm leading-relaxed text-textDescription">Ready to grow your business? Let's discuss your next step with a free consultation.</p>
        <Link href="/contact" className="blog-contact-cta mt-4 inline-flex min-h-11 w-full items-center justify-center gap-3 rounded-xl bg-[#56e6ef] px-4 py-3 text-center text-sm font-bold text-black no-underline transition-colors hover:bg-[#74edf6] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navTextHover sm:w-auto">
          Get a Free Consultation
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </Link>
      </div>
    </section>
  );
}
