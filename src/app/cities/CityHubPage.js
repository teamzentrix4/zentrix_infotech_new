'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import ContactForm from '@/components/ContactForm';
import ClientLogosMarquee from '@/components/ClientLogosMarquee';
import TestimonialsSection from '@/components/TestimonialsSection';
import MoradabadFaq from '../moradabad/MoradabadFaq';
import CityHubDirectory from './CityHubDirectory';
import '../moradabad/moradabad.css';
import './city-hub.css';

function IndustryIcon({ index }) {
  const shapes = [
    <><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/><path d="M12 8v7m-3.5-3.5h7"/></>,
    <><path d="M3 21h18M5 21V7l7-4 7 4v14"/><path d="M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01"/></>,
    <><path d="M6 8h12l-1 12H7L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></>,
    <><path d="M3 21h18M5 21V9l5 3V9l5 3V5h4v16"/><path d="M9 17h.01M13 17h.01"/></>,
    <><path d="m12 3 2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3Z"/><path d="m19 17 .9 2.1L22 20l-2.1.9L19 23l-.9-2.1L16 20l2.1-.9L19 17Z"/></>,
    <><path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 11V8m-2 0h4"/></>,
  ];
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{shapes[index % shapes.length]}</svg>;
}

export default function CityHubPage({ page }) {
  useEffect(() => {
    const root = document.documentElement;
    const wasLight = root.classList.contains('light');
    root.classList.remove('light');
    root.classList.add('dark');
    return () => {
      root.classList.remove('dark');
      if (wasLight) root.classList.add('light');
    };
  }, []);
  const { slug, city_name: cityName, data = {} } = page;
  const { hero = {}, intro = {}, services = [], whyChooseUs = {}, industries = {}, directory = {}, cta = {}, faqs = [] } = data;
  const faqSchema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.filter(faq => faq.question && faq.answer).map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) };
  return <div className="moradabad-page city-hub-page">
    {faqSchema.mainEntity.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }} />}
    <header className="moradabad-hero city-hub-hero"><div className="moradabad-hero-background"><img src="/HeroBG1.svg" alt=""/><img className="moradabad-hero-corner moradabad-hero-corner-left" src="/HeroLeftCornerBG.svg" alt=""/><img className="moradabad-hero-corner moradabad-hero-corner-right" src="/HeroRightCornerBG.svg" alt=""/></div><div className="moradabad-hero-content city-hub-hero-content"><span className="moradabad-eyebrow">{hero.eyebrow || `DIGITAL PARTNER FOR ${cityName.toUpperCase()}`}</span><h1>{hero.title}</h1><p>{hero.description}</p><div className="moradabad-hero-actions">{hero.primaryButtonText && <Link className="moradabad-button moradabad-button-light" href={hero.primaryButtonLink || '/contact'}>{hero.primaryButtonText}</Link>}{hero.secondaryButtonText && <Link className="moradabad-button" href={hero.secondaryButtonLink || '#city-services'}>{hero.secondaryButtonText} →</Link>}</div></div></header>
    <div className="moradabad-trusted-strip"><ClientLogosMarquee /></div>
    <nav className="moradabad-breadcrumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/cities">Cities</Link><span>/</span><span>{cityName}</span></nav>
    <main className="moradabad-main city-hub-main"><div className="moradabad-page-layout"><article className="moradabad-intro city-hub-intro"><span className="moradabad-kicker">{intro.kicker || `ZENTRIX INFOTECH · ${cityName.toUpperCase()}`}</span><h2>{intro.heading}</h2>{(intro.paragraphs || []).filter(Boolean).map((paragraph, index) => <p key={index}>{paragraph}</p>)}{(intro.primaryButtonText || intro.secondaryButtonText) && <div className="moradabad-actions">{intro.primaryButtonText && <Link href={intro.primaryButtonLink || '#city-consultation'} className="moradabad-button">{intro.primaryButtonText}</Link>}{intro.secondaryButtonText && <Link href={intro.secondaryButtonLink || '/contact'} className="moradabad-button moradabad-button-secondary">{intro.secondaryButtonText}</Link>}</div>}</article>
      <div className="moradabad-long-content">
      {services.length > 0 && <section id="city-services" className="moradabad-section"><div className="moradabad-section-heading"><span className="moradabad-kicker">WHAT WE CAN BUILD</span><h2>Technology services for {cityName} businesses</h2></div><div className="moradabad-service-grid">{services.filter(service => service.title).map((service, index) => <article className="moradabad-service-card" key={`${service.title}-${index}`}><span className="moradabad-service-number">{String(index + 1).padStart(2, '0')}</span><h3>{service.title}</h3><p>{service.description}</p>{service.href && <Link href={service.href}>Explore service →</Link>}</article>)}</div></section>}
      {whyChooseUs.items?.some(item => item.title) && <section className="moradabad-section moradabad-why" id="city-why-choose-us"><div className="moradabad-why-layout"><div className="moradabad-why-intro"><span className="moradabad-kicker">{whyChooseUs.kicker || 'THE ZENTRIX ADVANTAGE'}</span><h2>{whyChooseUs.heading}</h2><span className="moradabad-why-divider" aria-hidden="true"/><p>{whyChooseUs.description}</p><Link href="#city-consultation" className="moradabad-button moradabad-why-cta">Let&apos;s discuss your business ↗</Link></div><div className="moradabad-why-list">{whyChooseUs.items.filter(item => item.title).map((item, index) => <article className="moradabad-why-item" key={`${item.title}-${index}`}><span className="moradabad-why-number">{String(index + 1).padStart(2, '0')}</span><div className="moradabad-why-content"><h3>{item.title}</h3><p>{item.description}</p></div><span className="moradabad-why-arrow" aria-hidden="true">↗</span></article>)}</div></div></section>}
      {industries.items?.some(item => item.title) && <section className="moradabad-section moradabad-industries" id="city-industries"><div className="moradabad-section-heading"><span className="moradabad-kicker">{industries.kicker || 'SECTORS WE SUPPORT'}</span><h2>{industries.heading}</h2><p>{industries.description}</p></div><div className="moradabad-service-grid moradabad-industries-grid">{industries.items.filter(item => item.title).map((item, index) => <article className="moradabad-service-card moradabad-industry-card" key={`${item.title}-${index}`}><div className="moradabad-industry-top"><span className="moradabad-industry-icon"><IndustryIcon index={index}/></span><span className="moradabad-service-number">{String(index + 1).padStart(2, '0')}</span></div><h3>{item.title}</h3><p className="moradabad-industry-desc-desktop">{item.description}</p><p className="moradabad-industry-desc-mobile">{item.description}</p></article>)}</div></section>}
      {!!(directory.directLinks?.length || directory.groups?.length || directory.links?.length) && <section className="moradabad-directory"><div className="moradabad-section-heading"><span className="moradabad-kicker">{directory.kicker || 'EXPLORE LOCAL SERVICES'}</span><h2>{directory.heading}</h2><p>{directory.description}</p></div><CityHubDirectory title={directory.heading} groups={directory.groups} directLinks={directory.directLinks} links={directory.links}/></section>}
      </div>
      <aside id="city-consultation" className="moradabad-form-card city-hub-contact"><span className="moradabad-kicker">LET&apos;S TALK</span><h2>{cta.heading || 'Get a free consultation'}</h2><p>{cta.description}</p><ContactForm seoPage={{ title: hero.title, slug: `cities/${slug}` }} /></aside>
      </div>
    </main>
    <div className="moradabad-reviews-strip"><TestimonialsSection /></div>
    {faqs.filter(faq => faq.question && faq.answer).length > 0 && <div className="moradabad-main"><section className="moradabad-section moradabad-faq"><div className="moradabad-section-heading"><span className="moradabad-kicker">COMMON QUESTIONS</span><h2>Frequently Asked Questions</h2></div><MoradabadFaq faqs={faqs.filter(faq => faq.question && faq.answer)} /></section></div>}
  </div>;
}
