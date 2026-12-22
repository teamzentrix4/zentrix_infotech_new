'use client';

import { useState } from 'react';
import Link from 'next/link';

const WORD_OVERRIDES = {
  seo: 'SEO',
  aso: 'ASO',
  ppc: 'PPC',
  ui: 'UI',
  ux: 'UX',
  ecommerce: 'E-commerce',
  whatsapp: 'WhatsApp',
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
  google: 'Google',
};

function slugTitle(slug) {
  const lastSegment = slug
    .split('/')
    .filter(Boolean)
    .filter((part) => part !== 'cities' && part !== 'bareilly')
    .join('-');

  return lastSegment
    .replace(/\bui-ux\b/g, 'UI/UX')
    .split('-')
    .map((word) => WORD_OVERRIDES[word.toLowerCase()] || word.replace(/^\w/, (letter) => letter.toUpperCase()))
    .join(' ')
    .replace(/\bUi\/Ux\b/g, 'UI/UX');
}

export default function BareillySeoDirectory({ categories }) {
  const [activeCategory, setActiveCategory] = useState(-1);
  const [visibleCount, setVisibleCount] = useState(20);

  function toggleCategory(index) {
    if (activeCategory === index) {
      setActiveCategory(-1);
      setVisibleCount(20);
      return;
    }

    setActiveCategory(index);
    setVisibleCount(20);
  }

  return (
    <div className="bareilly-category-list">
      {categories.map((group, index) => {
        const isOpen = activeCategory === index;
        const currentVisibleCount = isOpen ? visibleCount : 20;
        const hasMore = group.slugs.length > 20;

        return (
          <section className="bareilly-category" id={`bareilly-category-${index}`} key={group.category}>
            <h3>
              <button
                type="button"
                className="bareilly-category-trigger"
                aria-expanded={isOpen}
                aria-controls={`bareilly-category-links-${index}`}
                onClick={() => toggleCategory(index)}
              >
                <span>{group.category}</span>
                <span className="bareilly-category-count">
                  {group.slugs.length} {group.slugs.length === 1 ? 'page' : 'pages'}
                </span>
                <span className="bareilly-category-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
            </h3>
            <div
              className="bareilly-category-content"
              id={`bareilly-category-links-${index}`}
              hidden={!isOpen}
            >
              <ul>
                {group.slugs.map((slug, slugIndex) => (
                  <li key={slug} hidden={slugIndex >= currentVisibleCount}>
                    <Link href={slug}>{slugTitle(slug)}</Link>
                  </li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  className="bareilly-view-more"
                  onClick={() => setVisibleCount(visibleCount < group.slugs.length ? visibleCount + 20 : 20)}
                >
                  {visibleCount < group.slugs.length
                    ? `View more (${Math.min(20, group.slugs.length - visibleCount)} more)`
                    : 'Show less'}
                </button>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
