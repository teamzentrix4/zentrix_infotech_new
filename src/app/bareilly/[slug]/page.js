import Link from 'next/link';
import { notFound } from 'next/navigation';
import ContactForm from '@/components/ContactForm';
import SEOPageRenderer from '@/components/seo/SEOPageRenderer';
import { publishedSeo } from '@/lib/seoPages';
import { normalizeSeoPage } from '@/lib/seoNormalize';
import { pool } from '@/lib/db';
import {
  getAllBareillySlugs,
  getBareillyPageBySlug,
} from '@/lib/bareillyPagesData';
import BareillyFaq from '../BareillyFaq';
import '../bareilly.css';

const BASE_URL = 'https://www.zentrixinfotech.com';

async function findPublishedDbPage(slug) {
  try {
    return await publishedSeo(`bareilly/${slug}`);
  } catch {
    return null;
  }
}

export function generateStaticParams() {
  return getAllBareillySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = params;
  const dbRow = await findPublishedDbPage(slug);
  if (dbRow) {
    const p = normalizeSeoPage(dbRow);
    const m = p.metadata;
    const title = m.metaTitle || p.pageTitle;
    const description = m.metaDescription || p.hero.subtitle;
    return {
      title,
      description,
      keywords: [m.primaryKeyword, m.secondaryKeywords].filter(Boolean).join(', '),
      alternates: { canonical: m.canonicalUrl || `${BASE_URL}/${p.slug}` },
      robots: { index: m.indexEnabled, follow: m.followEnabled },
      openGraph: {
        title: m.openGraphTitle || title,
        description: m.openGraphDescription || description,
        images: [m.openGraphImageUrl],
      },
      twitter: {
        card: 'summary_large_image',
        title: m.twitterTitle || title,
        description: m.twitterDescription || description,
        images: [m.twitterImageUrl],
      },
    };
  }

  const page = getBareillyPageBySlug(slug);
  if (!page) return {};

  const canonicalUrl = `${BASE_URL}/bareilly/${page.slug}`;
  return {
    title: page.metaTitle,
    description: page.metaDescription,
    keywords: page.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: page.metaTitle,
      description: page.metaDescription,
      url: canonicalUrl,
      type: 'website',
    },
  };
}

export default async function BareillyServicePage({ params }) {
  const { slug } = params;

  const dbRow = await findPublishedDbPage(slug);
  if (dbRow) {
    const p = normalizeSeoPage(dbRow);
    let related = [];
    if (p.related.length) {
      try {
        related = (
          await pool.query(
            "SELECT slug,title FROM seo_pages WHERE status='published' AND slug=ANY($1::text[])",
            [p.related]
          )
        ).rows;
      } catch {}
    }
    return <SEOPageRenderer page={dbRow} relatedPages={related} />;
  }

  const page = getBareillyPageBySlug(slug);
  if (!page) notFound();

  const pageUrl = `${BASE_URL}/bareilly/${page.slug}`;
  const relatedPages = (page.relatedSlugs || [])
    .map((relatedSlug) => getBareillyPageBySlug(relatedSlug))
    .filter(Boolean);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      url: pageUrl,
      description: page.metaDescription,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
        { '@type': 'ListItem', position: 2, name: 'Bareilly', item: `${BASE_URL}/bareilly` },
        { '@type': 'ListItem', position: 3, name: page.title, item: pageUrl },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: page.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer },
      })),
    },
  ];

  return (
    <div className="bareilly-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas).replace(/</g, '\\u003c') }}
      />

      <header className="bareilly-hero">
        <div className="bareilly-hero-background" aria-hidden="true">
          <img src="/HeroBG1.svg" alt="" />
          <img className="bareilly-hero-corner bareilly-hero-corner-left" src="/HeroLeftCornerBG.svg" alt="" />
          <img className="bareilly-hero-corner bareilly-hero-corner-right" src="/HeroRightCornerBG.svg" alt="" />
        </div>
        <div className="bareilly-hero-content">
          <span className="bareilly-eyebrow">{page.eyebrow}</span>
          <h1>{page.title}</h1>
          <p>{page.heroDescription}</p>
          <div className="bareilly-hero-actions">
            <Link href="#bareilly-consultation" className="bareilly-button bareilly-button-light">
              Book a consultation
            </Link>
            <Link href="#bareilly-services" className="bareilly-button">
              Explore deliverables <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </header>

      <nav className="bareilly-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link href="/bareilly">Bareilly</Link>
        <span aria-hidden="true">/</span>
        <span>{page.title}</span>
      </nav>

      <main className="bareilly-main">
        <div className="bareilly-page-layout">
          <article className="bareilly-intro">
            <span className="bareilly-kicker">ZENTRIX INFOTECH · {page.category.toUpperCase()}</span>
            <h2>{page.introHeading}</h2>
            {page.introParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <div className="bareilly-actions">
              <Link href="#bareilly-consultation" className="bareilly-button">Book a free consultation</Link>
              <a
                href="https://wa.me/916397036898"
                target="_blank"
                rel="noopener noreferrer"
                className="bareilly-button bareilly-button-secondary"
              >
                Chat on WhatsApp
              </a>
            </div>
            <div className="bareilly-stats" aria-label="Key highlights">
              {page.stats.map((stat) => (
                <div key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </article>

          <div className="bareilly-long-content">
            <section className="bareilly-section" id="bareilly-services">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">WHAT&apos;S INCLUDED</span>
                <h2>Core capabilities for Bareilly businesses</h2>
                <p>Practical deliverables designed to turn online visibility into real enquiries and growth.</p>
              </div>
              <div className="bareilly-service-grid">
                {page.services.map((service, index) => (
                  <article className="bareilly-service-card" key={service.title}>
                    <span className="bareilly-service-number">0{index + 1}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <Link href={service.href}>Learn more <span aria-hidden="true">→</span></Link>
                  </article>
                ))}
              </div>
            </section>

            <section className="bareilly-section">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">WHY ZENTRIX INFOTECH</span>
                <h2>Key benefits of working with our team</h2>
              </div>
              <ul className="bareilly-benefits-list">
                {page.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
            </section>

            <section className="bareilly-section">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">HOW WE WORK</span>
                <h2>Our step-by-step process</h2>
                <p>A clear, collaborative workflow from initial audit through ongoing optimization.</p>
              </div>
              <div className="bareilly-process-grid">
                {page.process.map((step, index) => (
                  <article className="bareilly-process-card" key={step.title}>
                    <span>Step 0{index + 1}</span>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </article>
                ))}
              </div>
            </section>

            {relatedPages.length > 0 && (
              <section className="bareilly-section">
                <div className="bareilly-section-heading">
                  <span className="bareilly-kicker">RELATED BAREILLY SERVICES</span>
                  <h2>Explore more solutions in Bareilly</h2>
                </div>
                <div className="bareilly-related-grid">
                  {relatedPages.map((related) => (
                    <Link
                      className="bareilly-related-link"
                      key={related.slug}
                      href={`/bareilly/${related.slug}`}
                    >
                      <span>{related.category}</span>
                      <strong>{related.title}</strong>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="bareilly-section bareilly-faq">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">COMMON QUESTIONS</span>
                <h2>Frequently Asked Questions</h2>
              </div>
              <BareillyFaq faqs={page.faqs} />
            </section>

            <section className="bareilly-final-cta">
              <div>
                <span className="bareilly-kicker">READY TO GROW?</span>
                <h2>Start your Bareilly project with Zentrix Infotech</h2>
                <p>View all 30 dedicated service pages on our Bareilly hub or request a tailored consultation.</p>
              </div>
              <Link href="/bareilly" className="bareilly-button">
                View all Bareilly services <span aria-hidden="true">→</span>
              </Link>
            </section>
          </div>

          <aside className="bareilly-form-card" id="bareilly-consultation">
            <span className="bareilly-kicker">LET&apos;S TALK</span>
            <h2>Get a Free Consultation</h2>
            <p>Tell us what you want to build. Our team will get in touch to discuss your requirements.</p>
            <ContactForm seoPage={{ title: page.title, slug: `bareilly/${page.slug}` }} />
          </aside>
        </div>
      </main>
    </div>
  );
}
