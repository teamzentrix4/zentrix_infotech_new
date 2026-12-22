import Link from 'next/link';

const reasons = [
  {
    number: '01',
    title: 'Local Expertise, Wider Reach',
    description: "Strategies tailored to Bareilly's business environment and evolving customer needs.",
  },
  {
    number: '02',
    title: 'Solutions Built Around Your Business',
    description: 'Customized technology and marketing aligned with your objectives.',
  },
  {
    number: '03',
    title: 'Data-Driven Growth Strategies',
    description: 'Focused on meaningful visibility, customer engagement and business opportunities.',
  },
  {
    number: '04',
    title: 'End-to-End Digital Expertise',
    description: 'Development, branding and digital marketing through one integrated approach.',
  },
  {
    number: '05',
    title: 'Transparent & Collaborative Approach',
    description: 'Clear communication and a shared understanding of your project goals.',
  },
];

export default function BareillyWhyChooseUs() {
  return (
    <section
      className="bareilly-section bareilly-why"
      id="bareilly-why-choose-us"
      aria-labelledby="bareilly-why-title"
    >
      <div className="bareilly-why-layout">
        <div className="bareilly-why-intro">
          <span className="bareilly-kicker">THE ZENTRIX ADVANTAGE</span>
          <h2 id="bareilly-why-title">
            Why Bareilly Businesses <span>Choose Us.</span>
          </h2>
          <span className="bareilly-why-divider" aria-hidden="true" />
          <p>
            We bring together local market understanding, modern technology and
            growth-focused digital strategies to help your business move forward
            with confidence.
          </p>
          <Link href="#bareilly-consultation" className="bareilly-button bareilly-why-cta">
            Let&apos;s discuss your business <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="bareilly-why-list">
          {reasons.map((item) => (
            <article className="bareilly-why-item" key={item.number}>
              <span className="bareilly-why-number">{item.number}</span>
              <div className="bareilly-why-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <span className="bareilly-why-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
