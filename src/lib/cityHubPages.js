import { pool } from '@/lib/db';

const decodeEntities = value => value.replace(/&amp;|&lt;|&gt;|&quot;|&#39;|&apos;|&nbsp;/gi, entity => ({ '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'", '&nbsp;': ' ' })[entity.toLowerCase()] || entity);
const text = (value, max = 12000) => typeof value === 'string' ? decodeEntities(value.trim()).slice(0, max) : '';
const normalizeLoaded = value => typeof value === 'string' ? decodeEntities(value) : Array.isArray(value) ? value.map(normalizeLoaded) : value && typeof value === 'object' ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, normalizeLoaded(item)])) : value;
const list = (value, mapper, max = 60) => Array.isArray(value) ? value.slice(0, max).map(mapper) : [];
const item = (value, fields) => Object.fromEntries(fields.map(([key, max]) => [key, text(value?.[key], max)]));
function directoryContent(value) {
  const groups = Array.isArray(value?.groups) ? value.groups : [];
  const directLinks = Array.isArray(value?.directLinks) ? value.directLinks : [];
  if (Array.isArray(value?.groups) || Array.isArray(value?.directLinks)) {
    return {
      groups: list(groups, group => ({ title: text(group?.title, 180), links: list(group?.links, link => item(link, [['title', 180], ['href', 500]]), 100) }), 60),
      directLinks: list(directLinks, link => item(link, [['title', 180], ['href', 500]]), 100),
    };
  }
  const grouped = new Map(), standalone = [];
  for (const link of Array.isArray(value?.links) ? value.links : []) {
    const normalized = item(link, [['category', 180], ['title', 180], ['href', 500]]);
    if (!normalized.category) standalone.push({ title: normalized.title, href: normalized.href });
    else {
      if (!grouped.has(normalized.category)) grouped.set(normalized.category, []);
      grouped.get(normalized.category).push({ title: normalized.title, href: normalized.href });
    }
  }
  return {
    groups: [...grouped].map(([title, links]) => ({ title, links })),
    directLinks: standalone,
  };
}

export function validateCityHub(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid city hub content.');
  const slug = text(input.slug, 120).toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Error('Choose a valid city slug.');
  const data = {
    metadata: item(input.metadata, [['metaTitle', 200], ['metaDescription', 500], ['canonical', 500], ['ogImage', 1000], ['keywords', 1000]]),
    hero: item(input.hero, [['eyebrow', 120], ['title', 220], ['description', 3000], ['primaryButtonText', 100], ['primaryButtonLink', 500], ['secondaryButtonText', 100], ['secondaryButtonLink', 500]]),
    intro: { ...item(input.intro, [['kicker', 120], ['heading', 220], ['primaryButtonText', 100], ['primaryButtonLink', 500], ['secondaryButtonText', 100], ['secondaryButtonLink', 500]]), paragraphs: list(input.intro?.paragraphs, value => text(value, 5000), 12) },
    services: list(input.services, value => item(value, [['title', 180], ['description', 2000], ['href', 500]]), 30),
    whyChooseUs: { ...item(input.whyChooseUs, [['kicker', 120], ['heading', 220], ['description', 3000]]), items: list(input.whyChooseUs?.items, value => item(value, [['title', 180], ['description', 2000]]), 30) },
    industries: { ...item(input.industries, [['kicker', 120], ['heading', 220], ['description', 3000]]), items: list(input.industries?.items, value => item(value, [['title', 180], ['description', 2000]]), 30) },
    directory: { ...item(input.directory, [['kicker', 120], ['heading', 220], ['description', 3000]]), ...directoryContent(input.directory) },
    cta: item(input.cta, [['heading', 220], ['description', 3000], ['buttonText', 100], ['buttonLink', 500]]),
    faqs: list(input.faqs, value => item(value, [['question', 500], ['answer', 5000]]), 50),
  };
  if (!data.hero.title) throw new Error('Hero heading is required.');
  if (!data.intro.heading) throw new Error('Introduction heading is required.');
  return { slug, data };
}

export async function getCityHubBySlug(slug, publishedOnly = true) {
  try {
    const { rows } = await pool.query(
      `SELECT h.id,h.city_slug AS slug,h.status,h.data,h.updated_at,c.name AS city_name
         FROM city_hub_pages h JOIN city_cards c ON c.slug=h.city_slug
        WHERE h.city_slug=$1 ${publishedOnly ? "AND h.status='published' AND c.visible=true" : ''} LIMIT 1`,
      [slug]
    );
    return rows[0] ? { ...rows[0], data: normalizeLoaded(rows[0].data) } : null;
  } catch {
    return null;
  }
}

export function cityHubMetadata(page, slug) {
  const metadata = page?.data?.metadata || {};
  const title = metadata.metaTitle || page?.data?.hero?.title || `${page?.city_name || slug} | Zentrix Infotech`;
  const description = metadata.metaDescription || page?.data?.hero?.description || '';
  return {
    title,
    description,
    keywords: metadata.keywords || undefined,
    alternates: { canonical: metadata.canonical || `https://www.zentrixinfotech.com/cities/${slug}` },
    openGraph: { title, description, url: metadata.canonical || `https://www.zentrixinfotech.com/cities/${slug}`, images: metadata.ogImage ? [metadata.ogImage] : undefined, type: 'website' },
  };
}

