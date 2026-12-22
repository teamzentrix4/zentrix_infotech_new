import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import ClientLogosMarquee from '@/components/ClientLogosMarquee';
import TestimonialsSection from '@/components/TestimonialsSection';
import MoradabadFaq from './MoradabadFaq';
import MoradabadIndustries from './MoradabadIndustries';
import MoradabadWhyChooseUs from './MoradabadWhyChooseUs';
import MoradabadSeoDirectory from './MoradabadSeoDirectory';
import seoCategories from '@/lib/moradabadSeoLinks.json';
import './moradabad.css';

export const metadata = {
  title: 'Zentrix Infotech | IT & Digital Marketing in Moradabad',
  description: 'Zentrix Infotech is an IT and digital marketing company in Moradabad offering SEO, website development, custom software, mobile apps and advertising services.',
  keywords: [
    'IT Company in Moradabad',
    'Digital Marketing Company in Moradabad',
    'Software Company in Moradabad',
    'Website Development Company in Moradabad',
    'SEO Company in Moradabad',
    'Social Media Marketing in Moradabad',
    'App Development Company in Moradabad',
    'Custom Software Development in Moradabad',
    'Google Ads Agency in Moradabad',
    'CRM Software Moradabad',
    'ERP Software Moradabad',
    'Video Editing Services in Moradabad',
    'Zentrix Infotech',
  ],
  alternates: {
    canonical: 'https://www.zentrixinfotech.com/cities/moradabad',
  },
  openGraph: {
    title: 'Zentrix Infotech | IT & Digital Marketing in Moradabad',
    description: 'Zentrix Infotech is an IT and digital marketing company in Moradabad offering SEO, website development, custom software, mobile apps and advertising services.',
    url: 'https://www.zentrixinfotech.com/cities/moradabad',
    type: 'website',
  },
};

const services = [
  {
    title: 'Custom Software Development',
    description: 'Purpose-built business tools, portals and integrations designed around the way your team works.',
    href: '/services/software-development',
  },
  {
    title: 'Website & E-commerce Development',
    description: 'Fast, responsive websites and online stores that make it easier for customers to find and choose you.',
    href: '/services/web-development',
  },
  {
    title: 'Mobile App Development',
    description: 'User-focused Android and cross-platform apps planned for real customer and business needs.',
    href: '/services/app-development',
  },
  {
    title: 'SEO & Digital Marketing',
    description: 'Practical search and marketing campaigns to improve visibility and bring more qualified enquiries.',
    href: '/services/digital-marketing',
  },
];

const faqs = [
  {
    question: 'What services does Zentrix Infotech offer in Moradabad?',
    answer: 'We work with businesses on custom software, websites, e-commerce, mobile apps, SEO, digital marketing, branding and UI/UX design.',
  },
  {
    question: 'Can you build software around our existing business process?',
    answer: 'Yes. We start by understanding your workflow, users and requirements, then recommend a suitable custom solution or integration.',
  },
  {
    question: 'How do I get a project estimate?',
    answer: 'Share your goals, preferred features and timeline through the consultation form. Our team will discuss the scope and provide a project estimate.',
  },
  {
    question: 'Do you work with small businesses and startups?',
    answer: 'Yes. We work with businesses at different stages and can help plan a practical first release that can grow as your needs change.',
  },
];

export default function MoradabadPage() {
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
    <div className="moradabad-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />

      <header className="moradabad-hero">
        <div className="moradabad-hero-background" aria-hidden="true">
          <img src="/HeroBG1.svg" alt="" />
          <img className="moradabad-hero-corner moradabad-hero-corner-left" src="/HeroLeftCornerBG.svg" alt="" />
          <img className="moradabad-hero-corner moradabad-hero-corner-right" src="/HeroRightCornerBG.svg" alt="" />
        </div>
        <div className="moradabad-hero-content">
          <span className="moradabad-eyebrow">DIGITAL PARTNER FOR LOCAL BUSINESSES</span>
          <h1>IT &amp; Digital Marketing Company in Moradabad</h1>
          <p>
            Transform your business with innovative technology, customized software, modern
            websites and data-driven digital marketing solutions. Based in Moradabad, Zentrix
            Infotech helps businesses compete locally, nationally and internationally.
          </p>
          <div className="moradabad-hero-actions">
            <Link href="#moradabad-consultation" className="moradabad-button moradabad-button-light">
              Book a consultation
            </Link>
            <Link href="#moradabad-services" className="moradabad-button">
              Explore services <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </header>

      <div className="moradabad-trusted-strip">
        <ClientLogosMarquee />
      </div>

      <div className="moradabad-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><span>Moradabad</span>
      </div>

      <main className="moradabad-main">
        <div className="moradabad-page-layout">
          <article className="moradabad-intro">
            <span className="moradabad-kicker">ZENTRIX INFOTECH · MORADABAD</span>
            <h2>Empowering Moradabad Businesses Through Technology &amp; Digital Innovation</h2>
            <p>
              Zentrix Infotech LLP is an IT and digital marketing company based in Moradabad,
              Uttar Pradesh, providing comprehensive technology and digital growth solutions to
              startups, small businesses, manufacturers, exporters, healthcare institutions and
              established enterprises.
            </p>
            <p>
              Moradabad, popularly known as the Brass City of India, has a strong manufacturing
              and handicraft export industry with connections to international markets. As
              businesses increasingly adopt digital technologies, having a professional online
              presence and efficient business management systems has become essential.
            </p>
            <p>
              At Zentrix Infotech, we help businesses bridge the gap between traditional
              operations and modern digital opportunities. From building responsive websites
              and launching targeted marketing campaigns to developing customized CRM, ERP and
              mobile applications, we deliver solutions tailored to your business requirements.
            </p>
            <p>
              Our approach combines modern technology, intuitive UI/UX design, creative marketing
              and data-driven strategies to help businesses improve operational efficiency,
              strengthen brand visibility and attract new customers.
            </p>
            <p>
              Whether you want to reach customers in Moradabad, expand across India or connect
              with international buyers, our team can help you build the right digital
              foundation.
            </p>
            <div className="moradabad-actions">
              <Link href="#moradabad-consultation" className="moradabad-button">Book a free consultation</Link>
              <a href="https://wa.me/916397036898" target="_blank" rel="noopener noreferrer" className="moradabad-button moradabad-button-secondary">Chat on WhatsApp</a>
            </div>

          </article>

          <div className="moradabad-long-content">
            <section className="moradabad-section" id="moradabad-services">
              <div className="moradabad-section-heading">
                <span className="moradabad-kicker">WHAT WE CAN BUILD</span>
                <h2>Technology services for Moradabad businesses</h2>
                <p>Get the right expertise for your next digital project, from the first conversation through delivery.</p>
              </div>
              <div className="moradabad-service-grid">
                {services.map((service, index) => (
                  <article className="moradabad-service-card" key={service.title}>
                    <span className="moradabad-service-number">0{index + 1}</span>
                    <h3>{service.title}</h3>
                    <p>{service.description}</p>
                    <Link href={service.href}>Explore service <span aria-hidden="true">→</span></Link>
                  </article>
                ))}
              </div>
            </section>

            <MoradabadWhyChooseUs />

            <MoradabadIndustries />

            <section className="moradabad-directory" aria-labelledby="moradabad-directory-title">
              <div className="moradabad-section-heading">
                <span className="moradabad-kicker">EXPLORE LOCAL SERVICES</span>
                <h2 id="moradabad-directory-title">Moradabad services &amp; resources</h2>
                <p>Browse our dedicated pages for software, websites, apps, marketing and more.</p>
              </div>
              <MoradabadSeoDirectory categories={seoCategories} />
            </section>
          </div>

          <aside className="moradabad-form-card" id="moradabad-consultation">
            <span className="moradabad-kicker">LET&apos;S TALK</span>
            <h2>Get a Free Consultation</h2>
            <p>Tell us what you want to build. Our team will get in touch to discuss your requirements.</p>
            <ContactForm seoPage={{ title: 'Zentrix Infotech in Moradabad', slug: 'cities/moradabad' }} />
          </aside>
        </div>
      </main>

      <div className="moradabad-reviews-strip">
        <TestimonialsSection />
      </div>

      <div className="moradabad-main">
        <section className="moradabad-section moradabad-faq">
          <div className="moradabad-section-heading">
            <span className="moradabad-kicker">COMMON QUESTIONS</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          <MoradabadFaq faqs={faqs} />
        </section>
      </div>
    </div>
  );
}
