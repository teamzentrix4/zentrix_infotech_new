import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const args = process.argv.slice(2).filter(arg => arg !== '--dry-run');
const sourceRepo = args.length ? path.resolve(args[0]) : fileURLToPath(new URL('../../kmjnhbgvzen/', import.meta.url));
const dryRun = process.argv.includes('--dry-run');
const appRoot = path.join(sourceRepo, 'src', 'app');
const seoGroups = ['(citypages)', '(software_keywords)', '(Industriespages)'];

if (args.length > 1 || !seoGroups.some(group => fs.existsSync(path.join(appRoot, group)))) {
  console.error('No legacy SEO route groups found in', appRoot);
  console.error('Usage: node scripts/migrate-hardcoded-seo.mjs [source-repo] [--dry-run]');
  process.exit(1);
}

const literalSource = String.raw`(["'\x60])((?:\\.|(?!\1)[\s\S])*?)\1`;
const literalRe = new RegExp(literalSource);

function decodeLiteral(match) {
  if (!match) return '';
  const quote = match[1];
  let value = match[2];
  value = value
    .replace(/\\u\{([0-9a-f]+)\}/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/\\u([0-9a-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\x([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)))
    .replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t')
    .replace(new RegExp('\\\\' + quote, 'g'), quote).replace(/\\\\/g, '\\');
  return value.includes('${') ? value.replace(/\$\{[^}]+\}/g, '') : value;
}

function field(text, name, start = 0) {
  const re = new RegExp(`\\b${name}\\s*:\\s*${literalSource}`);
  const match = re.exec(text.slice(start));
  return decodeLiteral(match);
}

function allLiterals(text) {
  const re = new RegExp(literalSource, 'g');
  return [...text.matchAll(re)].map(decodeLiteral);
}

function cleanText(value = '') {
  return value
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, ' ')
    .replace(/\{\s*["']\s*["']\s*\}/g, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{[^{}]*\}/g, ' ')
    .replace(/&apos;|&#39;/g, "'").replace(/&quot;|&#34;/g, '"')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
}

function tagMatches(text, tag) {
  const re = new RegExp(`<${tag}\\b[^>]*>([\\s\\S]*?)<\\/${tag}>`, 'gi');
  return [...text.matchAll(re)].map(match => ({ index: match.index, text: cleanText(match[1]), raw: match[0] })).filter(item => item.text);
}

function metadataFrom(page) {
  const metadata = page.split(/export\s+default/)[0];
  const alternates = metadata.indexOf('alternates');
  const openGraph = metadata.indexOf('openGraph');
  const keywordStart = metadata.search(/\bkeywords\s*:/);
  let keywords = field(metadata, 'keywords');
  if (!keywords && keywordStart >= 0) {
    const array = metadata.slice(keywordStart).match(/keywords\s*:\s*\[([\s\S]*?)\]/);
    if (array) keywords = allLiterals(array[1]).join(', ');
  }
  return {
    metaTitle: field(metadata, 'title'),
    metaDescription: field(metadata, 'description'),
    keywords,
    canonical: alternates >= 0 ? field(metadata, 'canonical', alternates) : '',
    ogImage: openGraph >= 0 ? field(metadata.slice(openGraph).match(/\bimages\s*:\s*\[([\s\S]*?)\]/)?.[1] || '', 'url') : ''
  };
}

function heroFrom(banner) {
  const h1 = tagMatches(banner, 'h1')[0]?.text || '';
  const paragraphs = tagMatches(banner, 'p');
  const h1Index = banner.search(/<h1\b/i);
  const subtitle = paragraphs.find(item => item.index > h1Index)?.text || '';
  const background = banner.match(/backgroundImage\s*:\s*["'\x60]url\(["']?([^"')]+)["']?\)/i)?.[1] || '';
  const image = banner.match(/<(?:img|Image)\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1] || '';
  return { title: h1, subtitle, heroImage: background || image };
}

function faqFrom(content) {
  const faqs = [];
  const add = (question, answer) => {
    question = cleanText(question).replace(/^Q?\d+[.)]\s*/i, '');
    answer = cleanText(answer);
    if (question && answer && !faqs.some(item => item.question.toLowerCase() === question.toLowerCase())) faqs.push({ question, answer });
  };

  const propRe = new RegExp(`<FaqItem\\b[\\s\\S]*?question\\s*=\\s*${literalSource}[\\s\\S]*?answer\\s*=\\s*${literalSource}[\\s\\S]*?\\/>`, 'gi');
  for (const match of content.matchAll(propRe)) add(decodeLiteral([null, match[1], match[2]]), decodeLiteral([null, match[3], match[4]]));

  const objectRe = new RegExp(`\\{\\s*question\\s*:\\s*${literalSource}\\s*,\\s*answer\\s*:\\s*${literalSource}`, 'gi');
  for (const match of content.matchAll(objectRe)) add(decodeLiteral([null, match[1], match[2]]), decodeLiteral([null, match[3], match[4]]));

  for (const heading of tagMatches(content, 'h3')) {
    if (!/^(?:Q\s*)?\d+[.)]|\?$/.test(heading.text)) continue;
    const after = content.slice(heading.index + heading.raw.length, heading.index + heading.raw.length + 2500);
    const answer = tagMatches(after, 'p')[0]?.text;
    if (answer) add(heading.text, answer);
  }
  return faqs.slice(0, 30);
}

function sectionsFrom(content) {
  const headings = tagMatches(content, 'h2');
  const sections = [];
  for (let index = 0; index < headings.length && sections.length < 30; index++) {
    const heading = headings[index];
    if (/frequently asked|^faqs?$/i.test(heading.text)) continue;
    const start = heading.index + heading.raw.length;
    const end = headings[index + 1]?.index ?? content.length;
    const chunk = content.slice(start, end);
    const paragraphs = tagMatches(chunk, 'p').map(item => item.text).filter(text => text.length > 20);
    const callout = tagMatches(chunk, 'h3')[0]?.text || tagMatches(chunk, 'h4')[0]?.text || '';
    const bullets = tagMatches(chunk, 'li').map(item => item.text).filter(Boolean).slice(0, 30);
    const body = paragraphs.join('\n\n').slice(0, 12000);
    if (body || bullets.length || callout) sections.push({ heading: heading.text.slice(0, 200), layout: callout ? 'highlight' : 'standard', callout: callout.slice(0, 200), body, bullets });
  }
  if (!sections.length) {
    const body = tagMatches(content, 'p').map(item => item.text).filter(text => text.length > 20).join('\n\n').slice(0, 12000);
    if (body) sections.push({ heading: 'About this service', layout: 'standard', callout: '', body, bullets: [] });
  }
  return sections;
}

function linksFrom(content, currentPath) {
  const links = [];
  const re = /<(?:Link|a)\b[^>]*(?:href\s*=\s*["']([^"']+)["'])[^>]*>([\s\S]*?)<\/(?:Link|a)>/gi;
  for (const match of content.matchAll(re)) {
    const url = match[1];
    const title = cleanText(match[2]);
    if (title && url.startsWith('/') && url !== '/' + currentPath && !links.some(item => item.url === url)) links.push({ title: title.slice(0, 200), url });
  }
  return links.slice(0, 50);
}

function servicesFrom(text) {
  const value = text.toLowerCase();
  const services = [];
  const add = (condition, slug) => { if (condition) services.push(slug); };
  add(/\bweb(?:site)? development|web design|wordpress|shopify|ecommerce website/.test(value), 'web-development');
  add(/\bapp development|mobile app|android|ios|flutter/.test(value), 'app-development');
  add(/\bsoftware|\bcrm\b|\berp\b|cloud|saas/.test(value), 'software-development');
  add(/digital marketing|content marketing|lead generation|email marketing|influencer marketing/.test(value), 'digital-marketing');
  add(/\bseo\b|search engine/.test(value), 'search-engine-optimization');
  add(/social media|instagram|facebook marketing|youtube marketing|whatsapp marketing/.test(value), 'social-media-optimization');
  add(/\bppc\b|google ads|facebook ads|paid advertising/.test(value), 'ads-management');
  add(/branding|graphic design/.test(value), 'branding');
  add(/ui.?ux/.test(value), 'ui-ux-design');
  add(/video marketing|video shoot|video editing/.test(value), 'video-shoot-editing');
  return [...new Set(services)];
}

function routePath(groupRoot, directory) {
  return path.relative(groupRoot, directory).split(path.sep).filter(Boolean).map(segment => segment
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')).join('/');
}

function collectPages() {
  const records = [];
  const usedPaths = new Set();
  for (const group of seoGroups) {
    const groupRoot = path.join(appRoot, group);
    if (!fs.existsSync(groupRoot)) continue;
    const directories = [groupRoot];
    while (directories.length) {
      const directory = directories.pop();
      for (const entry of fs.readdirSync(directory, { withFileTypes: true })) if (entry.isDirectory()) directories.push(path.join(directory, entry.name));
      const pageFile = path.join(directory, 'page.jsx');
      if (!fs.existsSync(pageFile)) continue;
      let slug = routePath(groupRoot, directory);
      if (!slug) continue;

      const page = fs.readFileSync(pageFile, 'utf8');
      const bannerFile = path.join(directory, 'Banner.jsx');
      const contentFile = path.join(directory, 'Content.jsx');
      const banner = fs.existsSync(bannerFile) ? fs.readFileSync(bannerFile, 'utf8') : '';
      const content = fs.existsSync(contentFile) ? fs.readFileSync(contentFile, 'utf8') : page;
      const metadata = metadataFrom(page);
      // Legacy folders containing spaces can normalize to another page's exact path.
      if (path.basename(directory).includes(' ') && metadata.canonical) {
        const alternative = new URL(metadata.canonical).pathname.slice(1).replace(/\/$/, '');
        if (/^[a-z0-9]+(?:[-/][a-z0-9]+)*$/.test(alternative)) slug = alternative;
      }
      if (usedPaths.has(slug)) throw new Error('Duplicate legacy SEO path: ' + slug);
      usedPaths.add(slug);
      const hero = heroFrom(banner || page);
      const faqs = faqFrom(content);
      const title = hero.title || metadata.metaTitle.split('|')[0].trim() || slug.split('/').at(-1).split('-').map(word => word[0]?.toUpperCase() + word.slice(1)).join(' ');
      const canonical = metadata.canonical || `https://www.zentrixinfotech.com/${slug}`;
      const schema = faqs.length ? JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) }) : '';
      const data = {
        slug, title: title.slice(0, 200), status: 'published',
        metaTitle: metadata.metaTitle.slice(0, 200), metaDescription: metadata.metaDescription.slice(0, 1000), keywords: metadata.keywords.slice(0, 1000),
        canonical, ogImage: metadata.ogImage, badge: 'Zentrix Infotech', subtitle: (hero.subtitle || metadata.metaDescription).slice(0, 3000),
        heroImage: hero.heroImage, buttonText: 'Get Free Consultation', buttonLink: '/contact', stats: [],
        sections: sectionsFrom(content), faqs, services: servicesFrom(`${title} ${metadata.keywords}`), related: [], links: linksFrom(content, slug), schema
      };
      records.push({ slug, title: data.title, status: 'published', data, sourceGroup: group });
    }
  }
  return records.sort((a, b) => a.slug.localeCompare(b.slug));
}

const records = collectPages();
if (!records.length) throw new Error('No SEO pages found in ' + appRoot);
const groupCounts = Object.fromEntries(seoGroups.map(group => [group, records.filter(record => record.sourceGroup === group).length]));
console.log(`Found ${records.length} SEO pages`, groupCounts);

if (dryRun) {
  console.log('Dry run complete. No database changes were made.');
  process.exit(0);
}

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');
const client = new pg.Client({ connectionString: process.env.DATABASE_URL.replace(/([?&]sslmode=)require(?=&|$)/, '$1verify-full') });
await client.connect();
try {
  await client.query('BEGIN');
  await client.query(`CREATE TABLE IF NOT EXISTS seo_pages (
    id SERIAL PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*(/[a-z0-9]+(-[a-z0-9]+)*)*$'),
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
    data JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  )`);
  await client.query('ALTER TABLE seo_pages ADD COLUMN IF NOT EXISTS published_at TIMESTAMPTZ');
  let inserted = 0;
  for (let start = 0; start < records.length; start += 100) {
    const batch = records.slice(start, start + 100);
    const result = await client.query(`INSERT INTO seo_pages(slug,title,status,data,published_at)
      SELECT slug,title,status,data,now()
      FROM jsonb_to_recordset($1::jsonb) AS imported(slug text,title text,status text,data jsonb)
      ON CONFLICT(slug) DO NOTHING`, [JSON.stringify(batch)]);
    inserted += result.rowCount;
  }
  const { rows } = await client.query('SELECT count(*)::int AS count FROM seo_pages WHERE slug=ANY($1::text[])', [records.map(r => r.slug)]);
  if (rows[0].count !== records.length) throw new Error('Missing SEO pages after import.');
  await client.query('COMMIT');
  console.log('SEO migration complete:', inserted, 'inserted,', rows[0].count, 'paths verified.');
} catch (error) {
  await client.query('ROLLBACK');
  throw error;
} finally {
  await client.end();
}
