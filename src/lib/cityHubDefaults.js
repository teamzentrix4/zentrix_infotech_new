export const blankCityHub = (city = {}) => ({
  slug: city.slug || '', status: 'draft', metadata: { metaTitle: '', metaDescription: '', canonical: '', ogImage: '', keywords: '' },
  hero: { eyebrow: 'DIGITAL PARTNER FOR LOCAL BUSINESSES', title: `IT & Digital Marketing Company in ${city.name || '[City]'}`, description: '', primaryButtonText: 'Book a consultation', primaryButtonLink: '#city-consultation', secondaryButtonText: 'Explore services', secondaryButtonLink: '#city-services' },
  intro: { kicker: `ZENTRIX INFOTECH · ${String(city.name || '[CITY]').toUpperCase()}`, heading: `Empowering ${city.name || '[City]'} Businesses Through Technology & Digital Growth`, paragraphs: [''], primaryButtonText: 'Book a free consultation', primaryButtonLink: '#city-consultation', secondaryButtonText: 'Chat on WhatsApp', secondaryButtonLink: 'https://wa.me/916397036898' },
  services: [{ title: '', description: '', href: '/services' }], whyChooseUs: { kicker: 'THE ZENTRIX ADVANTAGE', heading: `Why ${city.name || '[City]'} Businesses Choose Us`, description: '', items: [{ title: '', description: '' }] },
  industries: { kicker: 'LOCAL INDUSTRIES', heading: `Industries we serve in ${city.name || '[City]'}`, description: '', items: [{ title: '', description: '' }] },
  directory: { kicker: 'EXPLORE LOCAL SERVICES', heading: `${city.name || '[City]'} services & resources`, description: '', links: [{ category: 'General / City / Blog', title: '', href: '' }] },
  cta: { heading: 'Get a free consultation', description: 'Tell us what you want to build and our team will get in touch.', buttonText: 'Contact us', buttonLink: '/contact' }, faqs: [{ question: '', answer: '' }],
});
