import mammoth from 'mammoth';
import { NextResponse } from 'next/server';
import sanitizeHtml from 'sanitize-html';
import { currentAdminUser, hasPermission, sameOrigin } from '@/lib/adminAuth';
import { blankCityHub } from '@/lib/cityHubDefaults';

export const dynamic = 'force-dynamic';
export async function POST(request) {
  const user = await currentAdminUser();
  if (!user) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  if (!hasPermission(user, 'cities')) return NextResponse.json({ error: 'Permission denied.' }, { status: 403 });
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Invalid request.' }, { status: 403 });
  try {
    const body = await request.formData(), file = body.get('file');
    if (!file || typeof file.arrayBuffer !== 'function' || file.size > 2 * 1024 * 1024 || !/\.(docx|txt|json)$/i.test(file.name || '')) return NextResponse.json({ error: 'Choose a DOCX, TXT or JSON file under 2 MB.' }, { status: 400 });
    const buffer = Buffer.from(await file.arrayBuffer());
    if (/\.(txt|json)$/i.test(file.name)) {
      const content = buffer.toString('utf8');
      if (content.includes('\u0000')) return NextResponse.json({ error: 'Invalid text file.' }, { status: 400 });
      try { return NextResponse.json({ data: JSON.parse(content) }); }
      catch { return NextResponse.json({ error: 'TXT imports must use the downloaded JSON template.' }, { status: 400 }); }
    }
    if (buffer[0] !== 0x50 || buffer[1] !== 0x4b) return NextResponse.json({ error: 'Invalid DOCX file.' }, { status: 400 });
    const extracted = await mammoth.extractRawText({ buffer });
    const rawText = sanitizeHtml(extracted.value, { allowedTags: [], allowedAttributes: {} });
    const cityMatch = rawText.match(/^CITY:\s*(.+)$/im), slugMatch = rawText.match(/^URL:\s*(.+)$/im);
    const city = cityMatch?.[1]?.trim() || 'Moradabad', data = blankCityHub({ name: city, slug: slugMatch?.[1]?.trim() || 'moradabad' });
    const splitPair = value => { const parts = value.split('|').map(part => part.trim()); return [parts[0] || '', parts.slice(1, -1).join(' | '), parts.at(-1) || '']; };
    const lines = rawText.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    data.services = []; data.whyChooseUs.items = []; data.industries.items = []; data.directory.links = []; data.directory.groups = []; data.directory.directLinks = []; data.faqs = [];
    let pendingQuestion = '';
    for (const line of lines) {
      const at = line.indexOf(':'); if (at < 0) continue;
      const key = line.slice(0, at).trim().toUpperCase(), value = line.slice(at + 1).trim();
      if (key === 'META TITLE') data.metadata.metaTitle = value;
      else if (key === 'META DESCRIPTION') data.metadata.metaDescription = value;
      else if (key === 'CANONICAL') data.metadata.canonical = value;
      else if (key === 'KEYWORDS') data.metadata.keywords = value;
      else if (key === 'OG IMAGE') data.metadata.ogImage = value;
      else if (key === 'HERO EYEBROW') data.hero.eyebrow = value;
      else if (key === 'HERO H1') data.hero.title = value;
      else if (key === 'HERO DESCRIPTION') data.hero.description = value;
      else if (key === 'PRIMARY BUTTON') [data.hero.primaryButtonText, , data.hero.primaryButtonLink] = splitPair(value);
      else if (key === 'SECONDARY BUTTON') [data.hero.secondaryButtonText, , data.hero.secondaryButtonLink] = splitPair(value);
      else if (key === 'INTRO KICKER') data.intro.kicker = value;
      else if (key === 'INTRO HEADING') data.intro.heading = value;
      else if (/^INTRO PARAGRAPH \d+$/.test(key)) data.intro.paragraphs[Number(key.match(/\d+/)[0]) - 1] = value;
      else if (key === 'INTRO PRIMARY BUTTON') [data.intro.primaryButtonText, , data.intro.primaryButtonLink] = splitPair(value);
      else if (key === 'INTRO SECONDARY BUTTON') [data.intro.secondaryButtonText, , data.intro.secondaryButtonLink] = splitPair(value);
      else if (key === 'SERVICE') { const [title, description, href] = splitPair(value); data.services.push({ title, description, href }); }
      else if (key === 'WHY HEADING') data.whyChooseUs.heading = value;
      else if (key === 'WHY DESCRIPTION') data.whyChooseUs.description = value;
      else if (key === 'WHY ITEM') { const parts = value.split('|').map(part => part.trim()); data.whyChooseUs.items.push({ title: parts[0] || '', description: parts.slice(1).join(' | ') }); }
      else if (key === 'INDUSTRIES HEADING') data.industries.heading = value;
      else if (key === 'INDUSTRY') { const parts = value.split('|').map(part => part.trim()); data.industries.items.push({ title: parts[0] || '', description: parts.slice(1).join(' | ') }); }
      else if (key === 'DIRECTORY HEADING') data.directory.heading = value;
      else if (key === 'DIRECTORY LINK') { const parts = value.split('|').map(part => part.trim()); const title = parts.length > 2 ? parts[0] : 'General / City / Blog'; const link = { title: parts.length > 2 ? parts[1] : parts[0], href: parts.at(-1) || '' }; let group = data.directory.groups.find(item => item.title === title); if (!group) { group = { title, links: [] }; data.directory.groups.push(group); } group.links.push(link); }
      else if (key === 'DIRECT LINK') { const parts = value.split('|').map(part => part.trim()); data.directory.directLinks.push({ title: parts[0] || '', href: parts.at(-1) || '' }); }
      else if (key === 'DIRECTORY GROUP') data.directory.groups.push({ title: value, links: [] });
      else if (key === 'GROUP LINK') { const parts = value.split('|').map(part => part.trim()); const title = parts[0] || ''; let group = data.directory.groups.find(item => item.title === title); if (!group) { group = { title, links: [] }; data.directory.groups.push(group); } group.links.push({ title: parts[1] || '', href: parts.at(-1) || '' }); }
      else if (key === 'CTA HEADING') data.cta.heading = value;
      else if (key === 'CTA DESCRIPTION') data.cta.description = value;
      else if (key === 'CTA BUTTON') [data.cta.buttonText, , data.cta.buttonLink] = splitPair(value);
      else if (key === 'Q') pendingQuestion = value;
      else if (key === 'A' && pendingQuestion) { data.faqs.push({ question: pendingQuestion, answer: value }); pendingQuestion = ''; }
    }
    data.intro.paragraphs = data.intro.paragraphs.filter(Boolean);
    return NextResponse.json({ data });
  } catch (error) {
    console.error('City hub import error', error.code || error.message);
    return NextResponse.json({ error: 'Could not read the City Hub document.' }, { status: 400 });
  }
}
