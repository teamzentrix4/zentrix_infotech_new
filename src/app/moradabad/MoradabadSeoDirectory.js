'use client';

import { useState } from 'react';
import Link from 'next/link';

function slugTitle(slug) {
  return slug
    .split('/')
    .filter(Boolean)
    .filter((part) => part !== 'cities' && part !== 'moradabad')
    .join(' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function MoradabadSeoDirectory({ categories }) {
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
    <div className="moradabad-category-list">
      {categories.map((group, index) => {
        const isOpen = activeCategory === index;
        const currentVisibleCount = isOpen ? visibleCount : 20;
        const hasMore = group.slugs.length > 20;

        return (
          <section className="moradabad-category" id={`moradabad-category-${index}`} key={group.category}>
            <h3>
              <button
                type="button"
                className="moradabad-category-trigger"
                aria-expanded={isOpen}
                aria-controls={`moradabad-category-links-${index}`}
                onClick={() => toggleCategory(index)}
              >
                <span>{group.category}</span>
                <span className="moradabad-category-count">{group.slugs.length} pages</span>
                <span className="moradabad-category-icon" aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
            </h3>
            <div
              className="moradabad-category-content"
              id={`moradabad-category-links-${index}`}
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
                  className="moradabad-view-more"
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
