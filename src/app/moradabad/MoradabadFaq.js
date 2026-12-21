'use client';

import { useState } from 'react';

export default function MoradabadFaq({ faqs }) {
  const [openIndex, setOpenIndex] = useState(-1);

  function toggleFaq(index) {
    setOpenIndex((currentIndex) => (currentIndex === index ? -1 : index));
  }

  return (
    <div className="moradabad-faq-list">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        const answerId = `moradabad-faq-answer-${index}`;

        return (
          <article className="moradabad-faq-item" key={faq.question}>
            <h3>
              <button
                type="button"
                className="moradabad-faq-trigger"
                aria-expanded={isOpen}
                aria-controls={answerId}
                onClick={() => toggleFaq(index)}
              >
                <span>{faq.question}</span>
                <span className="moradabad-faq-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
            </h3>
            <div className="moradabad-faq-answer" id={answerId} hidden={!isOpen}>
              <p>{faq.answer}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
