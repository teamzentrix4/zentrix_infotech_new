import Link from 'next/link';
import ContactForm from '@/components/ContactForm';
import MoradabadSeoDirectory from './MoradabadSeoDirectory';
import seoCategories from '@/lib/moradabadSeoLinks.json';
import './moradabad.css';

export const metadata = {
  title: 'Web, App & Software Development Company in Moradabad | Zentrix Infotech',
  description: 'Zentrix Infotech helps Moradabad businesses grow with custom websites, mobile apps, software, e-commerce platforms, SEO and digital marketing.',
  alternates: {
    canonical: 'https://www.zentrixinfotech.com/moradabad',
  },
  openGraph: {
    title: 'Digital Solutions for Moradabad Businesses | Zentrix Infotech',
    description: 'Build your next website, app or business platform with Zentrix Infotech in Moradabad.',
    url: 'https://www.zentrixinfotech.com/moradabad',
    type: 'website',
  },
};

const services = [
  {
    title: 'Custom Software Development',
    description: 'Purpose-built business tools, portals and integrations designed around the way your team works.',
    href: '/software-development',
  },
  {
    title: 'Website & E-commerce Development',
    description: 'Fast, responsive websites and online stores that make it easier for customers to find and choose you.',
    href: '/web-development',
  },
  {
    title: 'Mobile App Development',
    description: 'User-focused Android and cross-platform apps planned for real customer and business needs.',
    href: '/app-development',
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
        <img src="/images/software-development-hero.webp" alt="" className="moradabad-hero-image" />
        <div className="moradabad-hero-content">
          <span className="moradabad-eyebrow">DIGITAL PARTNER FOR LOCAL BUSINESSES</span>
          <h1>Web, App &amp; Software Development in Moradabad</h1>
          <p>Thoughtful digital products and marketing that help Moradabad businesses move forward.</p>
          <Link href="#moradabad-consultation" className="moradabad-button">
            Discuss your project <span aria-hidden="true">→</span>
          </Link>
        </div>
      </header>

      <div className="moradabad-breadcrumb" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span><span>Moradabad</span>
      </div>

      <main className="moradabad-main">
        <section className="moradabad-intro-grid">
          <article className="moradabad-intro">
            <span className="moradabad-kicker">ZENTRIX INFOTECH · MORADABAD</span>
            <h2>Digital solutions built around your business</h2>
            <p>
              Looking for a technology partner in Moradabad? Zentrix Infotech helps local
              businesses plan, design and build websites, mobile apps and custom software.
              We bring strategy, development and digital marketing together, so your online
              presence can support real business goals.
            </p>
            <p>
              From manufacturers and retailers to healthcare, education and growing startups,
              we shape each project around its audience, workflow and next stage of growth.
              Start with a clear brief and our team will help you choose a practical way forward.
            </p>
            <div className="moradabad-actions">
              <Link href="#moradabad-consultation" className="moradabad-button">Book a free consultation</Link>
              <a href="https://wa.me/916397036898" target="_blank" rel="noopener noreferrer" className="moradabad-button moradabad-button-secondary">Chat on WhatsApp</a>
            </div>
            <div className="moradabad-stats" aria-label="Moradabad service page directory">
              <div><strong>15</strong><span>service categories</span></div>
              <div><strong>476</strong><span>Moradabad SEO pages</span></div>
              <div><strong>One team</strong><span>from planning to launch</span></div>
            </div>
          </article>

          <aside className="moradabad-form-card" id="moradabad-consultation">
            <span className="moradabad-kicker">LET&apos;S TALK</span>
            <h2>Get a Free Consultation</h2>
            <p>Tell us what you want to build. Our team will get in touch to discuss your requirements.</p>
            <ContactForm seoPage={{ title: 'Zentrix Infotech in Moradabad', slug: 'moradabad' }} />
          </aside>
        </section>

        <section className="moradabad-section">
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

        <section className="moradabad-two-column">
          <article className="moradabad-prose">
            <span className="moradabad-kicker">A PRACTICAL APPROACH</span>
            <h2>From the first idea to a product your customers can use</h2>
            <p>
              A successful digital project starts with understanding the problem. We work with
              you to define the audience, essential features and measures of success before
              recommending a design or technology stack.
            </p>
            <h3>Built for your customers and your team</h3>
            <p>
              Good software should be easy to use, reliable and ready to evolve. We keep
              performance, accessibility and maintainability in mind while designing responsive
              websites, mobile experiences, business applications and online stores.
            </p>
            <h3>Clear communication throughout</h3>
            <p>
              You stay involved at key milestones, with regular progress updates and a shared
              view of what is being built. After launch, we can help with improvements,
              integrations and ongoing digital growth.
            </p>
          </article>
          <aside className="moradabad-process-card">
            <h2>How we work</h2>
            <ol>
              <li><strong>Understand</strong><span>Discuss goals, users, requirements and constraints.</span></li>
              <li><strong>Plan</strong><span>Agree on a clear scope, milestones and priorities.</span></li>
              <li><strong>Design &amp; build</strong><span>Review the experience as we develop and refine it.</span></li>
              <li><strong>Launch &amp; improve</strong><span>Go live, measure results and plan the next iteration.</span></li>
            </ol>
          </aside>
        </section>

        <section className="moradabad-section moradabad-benefits">
          <div className="moradabad-section-heading">
            <span className="moradabad-kicker">WHY ZENTRIX INFOTECH</span>
            <h2>A collaborative technology partner</h2>
          </div>
          <ul>
            <li>One team for planning, design, development and digital marketing</li>
            <li>Solutions shaped around your users and business requirements</li>
            <li>Modern, scalable technology with performance in mind</li>
            <li>Transparent project communication and clear delivery milestones</li>
            <li>Support for businesses, startups and teams ready to grow online</li>
          </ul>
        </section>

        <section className="moradabad-section moradabad-faq">
          <div className="moradabad-section-heading">
            <span className="moradabad-kicker">COMMON QUESTIONS</span>
            <h2>Frequently Asked Questions</h2>
          </div>
          {faqs.map((faq) => (
            <details key={faq.question}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </section>

        <section className="moradabad-directory" aria-labelledby="moradabad-directory-title">
          <div className="moradabad-section-heading">
            <span className="moradabad-kicker">EXPLORE LOCAL SERVICES</span>
            <h2 id="moradabad-directory-title">Moradabad services &amp; resources</h2>
            <p>Browse our dedicated pages for software, websites, apps, marketing and more.</p>
          </div>
          <MoradabadSeoDirectory categories={seoCategories} />
        </section>

        <section className="moradabad-final-cta">
          <div>
            <span className="moradabad-kicker">YOUR NEXT STEP</span>
            <h2>Have a project in mind?</h2>
            <p>Let&apos;s talk about what your business needs and find a clear way to get started.</p>
          </div>
          <Link href="#moradabad-consultation" className="moradabad-button">Get a free consultation <span aria-hidden="true">→</span></Link>
        </section>
      </main>
    </div>
  );
}
