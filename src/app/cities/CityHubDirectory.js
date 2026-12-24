'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function CityHubDirectory({ title, groups = [], directLinks = [], links = [] }) {
  const [openIndex, setOpenIndex] = useState(-1);
  const normalizedGroups = groups.length ? groups : Object.entries(links.reduce((result, link) => {
    const category = link.category?.trim();
    if (category) (result[category] ||= []).push({ title: link.title, href: link.href });
    return result;
  }, {})).map(([heading, items]) => ({ title: heading, links: items }));
  const normalizedDirect = directLinks.length ? directLinks : links.filter(link => !link.category?.trim());
  if (!normalizedGroups.length && !normalizedDirect.length) return null;

  return <div className="moradabad-category-list">
    {normalizedDirect.filter(item => item.title && item.href).map((item, index) => <Link className="moradabad-directory-direct" href={item.href} key={`${item.href}-${index}`}><span>{item.title}</span><span aria-hidden="true">↗</span></Link>)}
    {normalizedGroups.filter(group => group.title && group.links?.some(link => link.title && link.href)).map((directoryGroup, index) => {
      const open = openIndex === index, id = `city-hub-directory-links-${index}`;
      const items = directoryGroup.links.filter(link => link.title && link.href);
      return <section className="moradabad-category" id={`city-hub-category-${index}`} key={`${directoryGroup.title}-${index}`}>
        <h3><button type="button" className="moradabad-category-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpenIndex(open ? -1 : index)}><span>{directoryGroup.title}</span><span className="moradabad-category-count">{items.length} {items.length === 1 ? 'link' : 'links'}</span><span className="moradabad-category-icon" aria-hidden="true">{open ? '−' : '+'}</span></button></h3>
        <div className="moradabad-category-content" id={id} hidden={!open}><ul>{items.map((item, itemIndex) => <li key={`${item.href}-${itemIndex}`}><Link href={item.href}>{item.title}</Link></li>)}</ul></div>
      </section>;
    })}
  </div>;
}
