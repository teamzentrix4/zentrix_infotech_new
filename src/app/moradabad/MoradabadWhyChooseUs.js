import Link from 'next/link';

const reasons = [
  {
    number: '01',
    title: 'Local Expertise, Wider Reach',
    description: "Strategies tailored to Moradabad's business environment and evolving customer needs.",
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

export default function MoradabadWhyChooseUs() {
  return (
    <section
      className="moradabad-section moradabad-why"
      id="moradabad-why-choose-us"
      aria-labelledby="moradabad-why-title"
    >
      <div className="moradabad-why-layout">
        <div className="moradabad-why-intro">
          <span className="moradabad-kicker">THE ZENTRIX ADVANTAGE</span>
          <h2 id="moradabad-why-title">
            Why Moradabad Businesses <span>Choose Us.</span>
          </h2>
          <span className="moradabad-why-divider" aria-hidden="true" />
          <p>
            We bring together local market understanding, modern technology and
            growth-focused digital strategies to help your business move forward
            with confidence.
          </p>
          <Link href="#moradabad-consultation" className="moradabad-button moradabad-why-cta">
            Let&apos;s discuss your business <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <div className="moradabad-why-list">
          {reasons.map((item) => (
            <article className="moradabad-why-item" key={item.number}>
              <span className="moradabad-why-number">{item.number}</span>
              <div className="moradabad-why-content">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
              <span className="moradabad-why-arrow" aria-hidden="true">↗</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
