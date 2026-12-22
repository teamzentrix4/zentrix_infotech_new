const industries = [
  {
    title: 'Hospital & Healthcare',
    shortDesc: 'Patient websites, local SEO & online reputation.',
    description: 'Patient-focused websites, appointment workflows, local SEO, doctor awareness campaigns and online reputation management for hospitals, clinics and diagnostic centres.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M19.5 12.572l-7.5 7.428-7.5-7.428a5 5 0 1 1 7.5-6.566 5 5 0 1 1 7.5 6.572" />
        <path d="M12 9v6M9 12h6" />
      </svg>
    ),
  },
  {
    title: 'Construction & Real Estate',
    shortDesc: 'Project sites, CRM leads & site-visit funnels.',
    description: 'Project microsites, walkthrough creatives, CRM lead tracking and geo-targeted ad funnels to turn online property enquiries into confirmed site visits.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V7l7-4 7 4v14" />
        <path d="M9 21v-5h6v5" />
        <path d="M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
      </svg>
    ),
  },
  {
    title: 'Retail & E-commerce',
    shortDesc: 'Online stores, shopping apps & order growth.',
    description: 'Fast online stores, mobile shopping apps, payment and shipping integrations and performance marketing built to grow orders and repeat customers.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 8h12l-1 12H7L6 8Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
    ),
  },
  {
    title: 'Manufacturing',
    shortDesc: 'Custom ERP, B2B catalogues & dealer leads.',
    description: 'Custom ERP and inventory software, B2B product catalogues, industrial SEO and dealer lead generation for factories and production units.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 21h18" />
        <path d="M5 21V9l5 3V9l5 3V5h4v16" />
        <path d="M9 17h.01M13 17h.01" />
      </svg>
    ),
  },
  {
    title: 'Zari-Zardozi & Handicrafts',
    shortDesc: 'Export catalogues, global SEO & buyer RFQs.',
    description: 'Export-ready digital catalogues, global B2B SEO, branding and international buyer enquiry funnels tailored for Bareilly’s Zari-Zardozi and furniture exporters.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3Z" />
        <path d="M19 17l.9 2.1L22 20l-2.1.9L19 23l-.9-2.1L16 20l2.1-.9L19 17Z" />
      </svg>
    ),
  },
  {
    title: 'Hotel & Hospitality',
    shortDesc: 'Booking sites, Maps SEO & social promotions.',
    description: 'Booking-friendly websites, Google Maps optimization, social media reels, influencer promotions and review management for hotels, cafes and restaurants.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 18h18" />
        <path d="M5 18a7 7 0 0 1 14 0" />
        <path d="M12 11V8" />
        <path d="M10 8h4" />
      </svg>
    ),
  },
];

export default function BareillyIndustries() {
  return (
    <section className="bareilly-section bareilly-industries" id="bareilly-industries" aria-labelledby="bareilly-industries-title">
      <div className="bareilly-section-heading">
        <span className="bareilly-kicker">SECTORS WE SUPPORT</span>
        <h2 id="bareilly-industries-title">Industries We Serve in Bareilly</h2>
        <p>Tailored software, websites and digital growth strategies built around the industries driving Bareilly&apos;s economy.</p>
      </div>
      <div className="bareilly-service-grid bareilly-industries-grid">
        {industries.map((industry, index) => (
          <article className="bareilly-service-card bareilly-industry-card" key={industry.title}>
            <div className="bareilly-industry-top">
              <span className="bareilly-industry-icon">{industry.icon}</span>
              <span className="bareilly-service-number">0{index + 1}</span>
            </div>
            <h3>{industry.title}</h3>
            <p className="bareilly-industry-desc-desktop">{industry.description}</p>
            <p className="bareilly-industry-desc-mobile">{industry.shortDesc}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
