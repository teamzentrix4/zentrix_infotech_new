'use client';

import { useState } from 'react';

export default function BareillyFaq({ faqs }) {
  const [openIndex, setOpenIndex] = useState(-1);

  function toggleFaq(index) {
    setOpenIndex((currentIndex) => (currentIndex === index ? -1 : index));
  }

  return (
    <div className="bareilly-faq-list">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        const answerId = `bareilly-faq-answer-${index}`;

        return (
          <article className="bareilly-faq-item" key={faq.question}>
            <h3>
              <button
                type="button"
                className="bareilly-faq-trigger"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => toggleFaq(index)}
              >
                <span>{faq.question}</span>
                <span className="bareilly-faq-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
            </h3>
            <div className="bareilly-faq-answer" id={answerId} hidden={!isOpen}>
              <p>{faq.answer}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
