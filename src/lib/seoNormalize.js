import { seoServices } from './seoServices';
export const DEFAULT_SEO_IMAGE = '/images/web-development-hero.webp';
export const DEFAULT_PAGE_SECTIONS = {  showMainServices:true, showCalculator:true,  showFooter:true };
export function normalizeSeoPage(input={}) {
  const data=input.data || input;
  const meta=data.metadata || {}, hero=data.hero || {};
  const badge = String(hero.badge || data.badge || '').trim();
  const sections=data.contentSections || data.sections || [];
  // The original migration marked every section containing a subheading as a highlight.
  // Those subheadings belong in the article flow. Keep explicit editor layouts intact.
  const migratedArticle = !data.contentSections && !data.hero && Array.isArray(data.sections)
    && Object.hasOwn(data, 'canonical') && Object.hasOwn(data, 'schema');
  const faqs=data.faqs || [];
  const hasAdminHeroImage=Object.prototype.hasOwnProperty.call(data,'heroImage');
  const banner=hasAdminHeroImage ? (data.heroImage || '') : (hero.imageUrl || data.heroImageUrl || '');
  return {
    id:input.id || data.id || null, slug:input.slug || data.slug || '', pageTitle:data.pageTitle || input.title || data.title || '', shortDescription:data.shortDescription || '',
    status:input.status || data.status || 'draft', createdAt:input.created_at || data.createdAt || null, updatedAt:input.updated_at || data.updatedAt || null, publishedAt:input.published_at || data.publishedAt || null,
    metadata:{metaTitle:meta.metaTitle || data.metaTitle || '',metaDescription:meta.metaDescription || data.metaDescription || '',primaryKeyword:meta.primaryKeyword || data.primaryKeyword || '',secondaryKeywords:meta.secondaryKeywords || data.secondaryKeywords || data.keywords || '',canonicalUrl:meta.canonicalUrl || data.canonical || '',openGraphTitle:meta.openGraphTitle || '',openGraphDescription:meta.openGraphDescription || '',openGraphImageUrl:meta.openGraphImageUrl || data.ogImage || DEFAULT_SEO_IMAGE,twitterTitle:meta.twitterTitle || '',twitterDescription:meta.twitterDescription || '',twitterImageUrl:meta.twitterImageUrl || DEFAULT_SEO_IMAGE,featuredImageUrl:meta.featuredImageUrl || DEFAULT_SEO_IMAGE,featuredImageAlt:meta.featuredImageAlt || '',indexEnabled:meta.indexEnabled !== false,followEnabled:meta.followEnabled !== false,includeInSitemap:meta.includeInSitemap !== false,sitemapPriority:meta.sitemapPriority ?? .7},
    hero:{badge:/^zentrix\s+infotech$/i.test(badge) ? '' : badge,h1:hero.h1 || data.h1 || data.title || input.title || '',subtitle:hero.subtitle || data.subtitle || '',description:hero.description || data.heroDescription || '',imageUrl:banner,imageAlt:hero.imageAlt || data.heroImageAlt || '',backgroundColor:hero.backgroundColor || '#ffffff',primaryButtonText:hero.primaryButtonText || data.buttonText || 'Get Free Quote',primaryButtonLink:hero.primaryButtonLink || data.buttonLink || '/contact',secondaryButtonText:hero.secondaryButtonText || '',secondaryButtonLink:hero.secondaryButtonLink || '',phoneWhatsapp:hero.phoneWhatsapp || '',stats:data.stats || hero.stats || []},
    contentSections:sections.map((s,i)=>({...s,headingTag:['h2','h3','h4'].includes(s.headingTag)?s.headingTag:'h2',layoutType:s.layoutType || (migratedArticle && s.callout ? 'standard' : s.layout) || 'standard',bodyHtml:s.bodyHtml || '',body:s.body || '',displayOrder:s.displayOrder ?? i})).sort((a,b)=>a.displayOrder-b.displayOrder),
    faqs:faqs.map((f,i)=>({...f,displayOrder:f.displayOrder ?? i})).sort((a,b)=>a.displayOrder-b.displayOrder),
    relatedServices:data.relatedServices || data.services || seoServices.map(s => s.slug), relatedLinks:data.relatedLinks || data.links || [], related:data.related || [],
    pageSections:{...DEFAULT_PAGE_SECTIONS,...Object.fromEntries(Object.entries(data.pageSections || {}).filter(([,v])=>v!=null))}, schemaJson:data.schemaJson || data.schema || ''
  };
}
