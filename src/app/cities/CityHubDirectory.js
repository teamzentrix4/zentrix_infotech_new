'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function CityHubDirectory({ title, links = [] }) {
  const [openIndex, setOpenIndex] = useState(-1);
  if (!links.length) return null;
  const categories = links.reduce((groups, item) => {
    const name = item.category?.trim() || title || 'Local services';
    (groups[name] ||= []).push(item);
    return groups;
  }, {});
  return <div className="moradabad-category-list">{Object.entries(categories).map(([category, items], index) => {
    const open = openIndex === index, id = `city-hub-directory-links-${index}`;
    return <section className="moradabad-category" id={`city-hub-category-${index}`} key={category}>
      <h3><button type="button" className="moradabad-category-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpenIndex(open ? -1 : index)}><span>{category}</span><span className="moradabad-category-count">pages</span><span className="moradabad-category-icon" aria-hidden="true">{open ? '−' : '+'}</span></button></h3>
      <div className="moradabad-category-content" id={id} hidden={!open}><ul>{items.map((item, itemIndex) => <li key={`${item.href}-${itemIndex}`}><Link href={item.href}>{item.title}</Link></li>)}</ul></div>
    </section>;
  })}</div>;
}
