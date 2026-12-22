import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import BareillyFaq from './BareillyFaq';
import BareillySeoDirectory from './BareillySeoDirectory';
import seoCategories from '@/lib/bareillySeoLinks.json';
import './bareilly.css';

export const metadata = {
  title: 'IT & Digital Marketing Company in Bareilly | Zentrix',
  description: 'Zentrix Infotech is an IT and digital marketing company in Bareilly offering SEO, website development, social media marketing, paid ads, branding, mobile apps and lead generation.',
  keywords: [
    'IT Company in Bareilly',
    'Digital Marketing Company in Bareilly',
    'Digital Marketing Agency in Bareilly',
    'SEO Services in Bareilly',
    'Local SEO Services in Bareilly',
    'Social Media Marketing Agency in Bareilly',
    'Website Development Company in Bareilly',
    'Mobile App Development in Bareilly',
    'PPC Google Ads Agency in Bareilly',
    'Facebook Ads Agency in Bareilly',
    'Branding Agency in Bareilly',
    'Lead Generation Services in Bareilly',
    'Online Reputation Management in Bareilly',
    'Zentrix Infotech',
  ],
  alternates: {
    canonical: 'https://www.zentrixinfotech.com/bareilly',
  },
  openGraph: {
    title: 'IT & Digital Marketing Company in Bareilly | Zentrix',
    description: 'Zentrix Infotech is an IT and digital marketing company in Bareilly offering SEO, website development, social media marketing, paid ads, branding, mobile apps and lead generation.',
    url: 'https://www.zentrixinfotech.com/bareilly',
    type: 'website',
  },
};

const services = [
  {
    title: 'Digital Marketing & Lead Generation',
    description: 'Result-driven SEO, Google Ads, Meta Ads, social media and WhatsApp campaigns built to bring qualified enquiries across Bareilly.',
    href: '/bareilly/digital-marketing-agency-in-bareilly',
  },
  {
    title: 'Website & E-commerce Development',
    description: 'Fast, responsive business websites and online stores that make it easier for customers to discover, trust and contact your brand.',
    href: '/bareilly/website-development-company-in-bareilly',
  },
  {
    title: 'Mobile App Development & ASO',
    description: 'User-focused Android and cross-platform apps backed by app store optimization to drive downloads and retention.',
    href: '/bareilly/mobile-app-development-in-bareilly',
  },
  {
    title: 'Branding, UI/UX & Video Marketing',
    description: 'Distinctive brand identities, graphic design, intuitive interfaces and engaging video content that stand out online.',
    href: '/bareilly/branding-agency-in-bareilly',
  },
];

const faqs = [
  {
    question: 'What services does Zentrix Infotech offer in Bareilly?',
    answer: 'We help Bareilly businesses with digital marketing, SEO, local SEO, ASO, social media marketing, PPC and Google Ads, Facebook Ads, website and mobile app development, branding, UI/UX design, content and video marketing, email and WhatsApp marketing, e-commerce marketing, lead generation and online reputation management.',
  },
  {
    question: 'Which Bareilly industries do you work with?',
    answer: 'We support exporters, Zari-Zardozi and handicraft businesses, manufacturers, hospitals and clinics, schools and colleges, real estate developers, restaurants and local small businesses across Bareilly.',
  },
  {
    question: 'How do I get a digital marketing or development estimate?',
    answer: 'Share your goals, target audience and preferred services through the consultation form. Our team will review your requirements and share a practical roadmap and project estimate.',
  },
  {
    question: 'Do you work with small businesses and startups in Bareilly?',
    answer: 'Yes. We work with businesses at every stage and plan focused, scalable campaigns and digital products that fit your current goals and grow with your business.',
  },
];

const totalCategories = seoCategories.length;
const totalPages = seoCategories.reduce((count, group) => count + group.slugs.length, 0);

export default function BareillyPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };

  return (
    <div className="bareilly-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />

      <header className="bareilly-hero">
        <div className="bareilly-hero-background" aria-hidden="true">
          <img src="/HeroBG1.svg" alt="" />
          <img className="bareilly-hero-corner bareilly-hero-corner-left" src="/HeroLeftCornerBG.svg" alt="" />
          <img className="bareilly-hero-corner bareilly-hero-corner-right" src="/HeroRightCornerBG.svg" alt="" />
        </div>
        <div className="bareilly-hero-content">
          <span className="bareilly-eyebrow">DIGITAL PARTNER FOR LOCAL BUSINESSES</span>
          <h1>IT &amp; Digital Marketing Company in Bareilly</h1>
          <p>
            Transform your business with result-driven digital marketing, SEO, modern websites,
            mobile apps and creative branding solutions. Zentrix Infotech helps Bareilly businesses
            build visibility, generate qualified leads and compete locally and globally.
          </p>
          <div className="bareilly-hero-actions">
            <Link href="#bareilly-consultation" className="bareilly-button bareilly-button-light">
              Book a consultation
            </Link>
            <Link href="#bareilly-services" className="bareilly-button">
              Explore services <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="bareilly-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><span>Bareilly</span>
      </div>

      <main className="bareilly-main">
        <div className="bareilly-page-layout">
          <article className="bareilly-intro">
            <span className="bareilly-kicker">ZENTRIX INFOTECH · BAREILLY</span>
            <h2>Empowering Bareilly Businesses Through Technology &amp; Digital Growth</h2>
            <p>
              Zentrix Infotech LLP is an IT and digital marketing company serving businesses in
              Bareilly, Uttar Pradesh — partnering with startups, small businesses, Zari-Zardozi
              and furniture exporters, manufacturers, hospitals, schools, real estate developers
              and hospitality brands.
            </p>
            <p>
              As one of Rohilkhand&apos;s fastest-growing commercial and educational hubs, Bareilly
              is seeing rapid digital adoption across Civil Lines, Rajendra Nagar, Rampur Garden,
              Pilibhit Bypass, Izatnagar and Parsakhera. Today, customers search Google, compare
              reviews, watch reels and enquire on WhatsApp before choosing any brand.
            </p>
            <p>
              At Zentrix Infotech, we connect traditional business strengths with modern digital
              execution. From high-converting websites and mobile apps to SEO, paid advertising,
              social media management, video marketing and online reputation management, every
              strategy is built around measurable business outcomes.
            </p>
            <p>
              Our team combines performance marketing, clean engineering, creative design and
              industry-specific insights so you get campaigns and digital platforms tailored to
              how Bareilly customers actually discover and buy.
            </p>
            <p>
              Whether you want to dominate local search in Bareilly, scale across Uttar Pradesh
              or reach national and export buyers, we can help you build the right digital
              foundation.
            </p>
            <div className="bareilly-actions">
              <Link href="#bareilly-consultation" className="bareilly-button">Book a free consultation</Link>
              <a href="https://wa.me/916397036898" target="_blank" rel="noopener noreferrer" className="bareilly-button bareilly-button-secondary">Chat on WhatsApp</a>
            </div>
            <div className="bareilly-stats" aria-label="Bareilly service page directory">
              <div><strong>{totalCategories}</strong><span>service categories</span></div>
              <div><strong>{totalPages}</strong><span>Bareilly SEO pages</span></div>
              <div><strong>Local to global</strong><span>business growth</span></div>
            </div>
          </article>

          <div className="bareilly-long-content">
            <section className="bareilly-section" id="bareilly-services">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">WHAT WE CAN BUILD</span>
                <h2>Digital services for Bareilly businesses</h2>
                <p>Get the right expertise for your next growth or technology project, from strategy through execution.</p>
              </div>
              <div className="bareilly-service-grid">
                {services.map((service, index) => (
                  <article className="bareilly-service-card" key={service.title}>
                    <span className="bareilly-service-number">0{index + 1}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <Link href={service.href}>Explore service <span aria-hidden="true">→</span></Link>
                  </article>
                ))}
              </div>
            </section>

            <section className="bareilly-directory" aria-labelledby="bareilly-directory-title">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">EXPLORE LOCAL SERVICES</span>
                <h2 id="bareilly-directory-title">Bareilly services &amp; resources</h2>
                <p>Browse our dedicated pages for digital marketing, SEO, social media, paid ads, web &amp; app development, branding and more.</p>
              </div>
              <BareillySeoDirectory categories={seoCategories} />
            </section>

            <section className="bareilly-section bareilly-faq">
              <div className="bareilly-section-heading">
                <span className="bareilly-kicker">COMMON QUESTIONS</span>
                <h2>Frequently Asked Questions</h2>
              </div>
              <BareillyFaq faqs={faqs} />
            </section>
          </div>

          <aside className="bareilly-form-card" id="bareilly-consultation">
            <span className="bareilly-kicker">LET&apos;S TALK</span>
            <h2>Get a Free Consultation</h2>
            <p>Tell us what you want to build. Our team will get in touch to discuss your requirements.</p>
            <ContactForm seoPage={{ title: 'Zentrix Infotech in Bareilly', slug: 'bareilly' }} />
          </aside>
        </div>
      </main>
    </div>
  );
}
