'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { servicesData } from '@/lib/servicesData';
import PreviousWorkCarousel from './PreviousWorkCarousel';
import VideoWorkCarousel from './VideoWorkCarousel';
import WebDevelopmentProjectsCarousel from './WebDevelopmentProjectsCarousel';
import AdsManagementShowcase from './AdsManagementShowcase';
import InstagramProfileShowcase from './InstagramProfileShowcase';
import SoftwareDevelopmentShowcase from './SoftwareDevelopmentShowcase';
import AppDevelopmentShowcase from './AppDevelopmentShowcase';
import ServiceExploreCarousel from './ServiceExploreCarousel';
import MarketingOrbit from './MarketingOrbit';
import SeoBanner from './SeoBanner';
import AdsManagementBanner from './AdsManagementBanner';
import VideoBanner from './VideoBanner';
import WebBanner from './WebBanner';

const IMPACT_METRICS = {
  'web-development': [
    ['+68%', 'Qualified lead growth', 'More enquiries after a faster, conversion-focused web experience.'],
    ['98+', 'PageSpeed score', 'Optimised Core Web Vitals across key landing pages and journeys.'],
    ['2.4x', 'Conversion lift', 'Clearer UX and stronger calls to action turning visits into intent.'],
    ['100%', 'Responsive coverage', 'Consistent, accessible experiences across mobile, tablet and desktop.'],
  ],
  'app-development': [
    ['42%', 'Faster workflows', 'Streamlined product flows help teams complete key tasks sooner.'],
    ['99.8%', 'Crash-free sessions', 'Stable releases backed by thoughtful testing and monitoring.'],
    ['4.7/5', 'User satisfaction', 'Simple interactions designed around real customer behaviour.'],
    ['12 wks', 'To first release', 'A focused MVP path from validated idea to usable product.'],
  ],
  'software-development': [
    ['31%', 'Lower operating cost', 'Automation and better systems reduce repetitive manual work.'],
    ['3.1x', 'Team productivity', 'Connected tools give teams faster access to the right information.'],
    ['99.9%', 'Platform availability', 'Resilient architecture built for dependable day-to-day operations.'],
    ['6 wks', 'Faster reporting', 'Decision-ready dashboards replace scattered spreadsheet workflows.'],
  ],
  'mvp-development': [
    ['4 wks', 'Idea to prototype', 'A tight discovery-to-prototype cycle keeps momentum high.'],
    ['3.2x', 'Faster validation', 'Real user feedback arrives earlier, before expensive scaling.'],
    ['54%', 'Less rework', 'Clear product priorities reduce avoidable build cycles.'],
    ['1', 'Focused launch scope', 'A practical first release built around the most valuable outcome.'],
  ],
  branding: [
    ['2.1x', 'Brand recall', 'A consistent identity makes the business easier to recognise and remember.'],
    ['46%', 'More engagement', 'Sharper visual storytelling encourages people to explore further.'],
    ['100%', 'Brand consistency', 'A usable system keeps every customer touchpoint aligned.'],
    ['14 days', 'To brand direction', 'A focused process turns early thinking into a clear creative route.'],
  ],
  'digital-marketing': [
    ['+240%', 'Traffic & lead growth', 'Compounding growth across organic search and paid campaigns.'],
    ['3.8x', 'Verified ROAS', 'Predictable revenue yield from better targeting and creative testing.'],
    ['41%', 'Lower CPL', 'Smarter optimisation brings qualified enquiries in more efficiently.'],
    ['92%', 'Campaign reporting', 'Clear performance visibility across every active channel.'],
  ],
  'digital-marketing/seo': [
    ['+186%', 'Organic visibility', 'More high-intent search impressions across priority topics.'],
    ['2.7x', 'Qualified clicks', 'Content and technical improvements attract stronger search demand.'],
    ['64%', 'Keyword growth', 'A structured content system expands coverage over time.'],
    ['95+', 'Technical health', 'Clean crawlability, speed and indexation foundations for growth.'],
  ],
  'digital-marketing/social-media-optimization': [
    ['+128%', 'Engagement growth', 'More meaningful interactions from consistent, platform-native content.'],
    ['3.4x', 'Content reach', 'A stronger publishing rhythm gives good ideas more momentum.'],
    ['57%', 'Profile actions', 'Clearer positioning turns social attention into profile visits and enquiries.'],
    ['5+', 'Active channels', 'One connected content system adapted across the right platforms.'],
  ],
  'digital-marketing/ads-management': [
    ['+73%', 'Qualified enquiries', 'Campaigns tuned for intent, not just impressions or vanity metrics.'],
    ['4.2x', 'Google Ads ROAS', 'Search spend focused on the audiences most likely to convert.'],
    ['3.6x', 'Meta Ads ROAS', 'Creative testing and audience signals improve paid social efficiency.'],
    ['−38%', 'Cost per lead', 'Continuous optimisation keeps acquisition costs under control.'],
  ],
  'video-shoot-editing': [
    ['+84%', 'Watch-through rate', 'Stronger openings and pacing keep the audience with the story.'],
    ['2.6x', 'Content reuse', 'One shoot becomes a practical library of channel-ready assets.'],
    ['+61%', 'Social shares', 'Distinctive visuals give people a reason to pass the story on.'],
    ['4K', 'Production quality', 'Polished capture, sound and finishing ready for premium channels.'],
  ],
  'video-editing': [
    ['+76%', 'Average retention', 'Sharper edits keep the message moving without losing clarity.'],
    ['3.0x', 'Content output', 'A flexible edit system turns long-form footage into more assets.'],
    ['+49%', 'Completion rate', 'Better rhythm and captions make every second easier to follow.'],
    ['48 hrs', 'Typical turnaround', 'A reliable post-production workflow keeps publishing on schedule.'],
  ],
  default: [
    ['+68%', 'Business growth', 'A focused digital experience built around measurable outcomes.'],
    ['2.4x', 'Conversion lift', 'Clearer journeys help more visitors take the next step.'],
    ['98+', 'Performance score', 'Fast, reliable delivery across the most important user journeys.'],
    ['100%', 'Launch support', 'A dependable handover with the guidance needed to keep moving.'],
  ],
};

export default function ServiceDetailTemplate({ serviceKey, showPreviousWork = true, showImpact = true, dashboard = null, marketingContent = null }) {
  const service = servicesData[serviceKey];
  const [activeSection, setActiveSection] = useState('overview');

  // Find other services for the bottom grid (deduplicated by slug)
  const otherServices = Array.from(
    new Map(Object.values(servicesData).map((s) => [s.slug, s])).values()
  ).filter((s) => s.slug !== service?.slug);

  const isAppDev = serviceKey === 'app-development' || service?.slug === 'app-development';
  const isHtmlBanner = ['video-shoot-editing', 'software-development', 'web-development', 'app-development', 'mvp-development', 'digital-marketing/social-media-optimization'].includes(service?.slug);
  const isFullBanner = ['digital-marketing/seo', 'digital-marketing/ads-management', 'digital-marketing/social-media-optimization'].includes(service?.slug);
  const displayPreviousWork = showPreviousWork && !isAppDev && service?.hidePreviousWork !== true;
  const displayImpact = showImpact && !isAppDev && service?.hideImpact !== true;
  const impactMetrics = service?.metrics || IMPACT_METRICS[serviceKey] || IMPACT_METRICS[service?.slug] || IMPACT_METRICS.default;

  useEffect(() => {
    const handleScroll = () => {
      const allIds = [];
      service?.toc?.forEach((item) => {
        allIds.push(item.id);
        if (item.sub) {
          item.sub.forEach((subItem) => allIds.push(subItem.id));
        }
      });

      const scrollPosition = window.scrollY + 200;
      for (let i = allIds.length - 1; i >= 0; i--) {
        const el = document.getElementById(allIds[i]);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(allIds[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [service]);

  if (!service) return null;

  return (
    <div className="service-detail-page flex flex-col items-center w-full font-headingfont bg-background text-textHeading relative transition-all duration-200">
      <div className="w-full relative z-10 flex flex-col items-center">
        <div className="w-full flex flex-col items-center mt-0 mb-12 sm:mb-16 z-10">
          <div className="w-full flex flex-col items-center relative">
            
            {/* Header Block */}
            <div className="blueprint-row spotlight-line w-full flex justify-center relative border-y">
              <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x px-4 sm:px-8 py-6 sm:py-9 lg:py-10">
                <div className="w-full flex flex-col gap-5 sm:gap-6">
                  
                  {/* Top Pill & Action Button */}
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-2">
                      {/* Pill Badge displaying Service Name */}
                      <span className="text-[11px] sm:text-xs uppercase tracking-[0.18em] font-bold text-navTextHover font-bodyfont">
                        {service.category || 'Digital solutions'}
                      </span>
                      <span className="flex items-center gap-2 text-sm sm:text-base font-semibold text-textHeading font-bodyfont">
                        <span className="w-2 h-2 rounded-full bg-navTextHover"></span>
                        {service.title}
                      </span>
                    </div>

                    <Link
                      href={service.ctaHref}
                      className="h-9 sm:h-10 flex items-center justify-between pl-3.5 sm:pl-4 pr-2 gap-2.5 sm:gap-3 rounded-xl bg-serviceBtnBg border border-border hover:border-[#56e6ef] hover:bg-[#56e6ef] text-textHeading hover:text-white transition-all duration-200 group/live shadow-sm"
                    >
                      <span className="font-semibold text-xs sm:text-sm font-headingfont whitespace-nowrap">
                        {service.ctaText}
                      </span>
                      <span className="w-6 h-6 sm:w-6.5 sm:h-6.5 rounded-lg bg-navTextHover flex items-center justify-center text-white group-hover/live:bg-white group-hover/live:text-navTextHover transition-all duration-200 flex-shrink-0">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="lucide lucide-arrow-right w-3.5 h-3.5 -rotate-45"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14"></path>
                          <path d="m12 5 7 7-7 7"></path>
                        </svg>
                      </span>
                    </Link>
                  </div>

                  {/* Headline Tagline (Bada / Large Heading) */}
                  <h1 className="max-w-5xl text-3xl sm:text-4xl md:text-[46px] lg:text-[52px] font-bold leading-[1.04] tracking-[-0.03em] text-textHeading font-headingfont">
                    {service.headline || service.title}
                  </h1>

                  {/* Catchy Tagline (Chota / Sub-heading) */}
                  <p className="font-bodyfont text-base sm:text-lg leading-relaxed text-textDescription max-w-[58rem]">
                    {service.tagline}
                  </p>

                  {/* Timeline, Engagement, Deliverables, Outcome */}
                  <dl className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 pt-4 spotlight-line border-t font-bodyfont">
                    <div className="flex flex-col gap-1 min-w-0 rounded-xl border border-border bg-cardBg/60 p-3 sm:p-4">
                      <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-textDescription font-semibold">Typical timeline</dt>
                      <dd className="text-xs sm:text-[13px] lg:text-sm font-semibold text-textHeading leading-snug">{service.timeline}</dd>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 rounded-xl border border-border bg-cardBg/60 p-3 sm:p-4">
                      <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-textDescription font-semibold">Engagement</dt>
                      <dd className="text-xs sm:text-[13px] lg:text-sm font-semibold text-textHeading leading-snug">{service.engagement}</dd>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 rounded-xl border border-border bg-cardBg/60 p-3 sm:p-4">
                      <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-textDescription font-semibold">Deliverables</dt>
                      <dd className="text-xs sm:text-[13px] lg:text-sm font-semibold text-textHeading leading-snug">{service.deliverables}</dd>
                    </div>
                    <div className="flex flex-col gap-1 min-w-0 rounded-xl border border-border bg-cardBg/60 p-3 sm:p-4">
                      <dt className="text-[10px] sm:text-[11px] uppercase tracking-wider text-textDescription font-semibold">Outcome</dt>
                      <dd className="text-xs sm:text-[13px] lg:text-sm font-semibold text-navTextHover leading-snug">{service.outcome}</dd>
                    </div>
                  </dl>

                  {/* Technologies Label & Tags */}
                  <div className="flex flex-col gap-2.5 pt-1">
                    <span className="text-[11px] sm:text-xs uppercase tracking-[0.16em] font-bold text-textDescription font-headingfont shrink-0">
                      Our capabilities &amp; toolkit
                    </span>
                    <ul className="flex flex-wrap gap-1.5 sm:gap-2 list-none p-0 m-0">
                      {service.tags.map((tag, idx) => (
                        <li
                          key={idx}
                          className="font-bodyfont text-[11px] sm:text-xs font-medium px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-md border border-border bg-cardBg text-textDescription shadow-sm"
>
                          {tag}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Hero Banner Section */}
            <div className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
              <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x p-3 sm:p-6">
                <div className={`border border-border bg-cardBg w-full ${serviceKey === 'digital-marketing' ? 'min-h-[420px] sm:aspect-[2/1] sm:min-h-0' : isHtmlBanner ? '' : service.slug === 'digital-marketing/ads-management' ? 'sm:aspect-[16/9]' : isFullBanner ? 'aspect-[16/9]' : 'aspect-[21/9] sm:aspect-[2/1]'} ${isFullBanner || isHtmlBanner ? '' : 'max-h-[560px]'} rounded-xl sm:rounded-2xl p-1 sm:p-1.5 overflow-hidden relative shadow-sm`}>
                  <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden relative bg-cardBg">
                    {serviceKey === 'digital-marketing' ? <MarketingOrbit /> : service.slug === 'digital-marketing/seo' ? <SeoBanner /> : service.slug === 'digital-marketing/ads-management' ? <AdsManagementBanner /> : service.slug === 'digital-marketing/social-media-optimization' ? <VideoBanner src="/smo-banner.html" selector=".smo-hero" title="Social media optimization animation" /> : service.slug === 'video-shoot-editing' ? <VideoBanner /> : service.slug === 'software-development' ? <VideoBanner src="/software-banner-2.html" selector=".sw2" title="Software development animation" /> : service.slug === 'web-development' ? <WebBanner /> : service.slug === 'app-development' ? <VideoBanner src="/app-banner-2.html" selector=".a2" title="App development animation" /> : service.slug === 'mvp-development' ? <VideoBanner src="/mvp-banner-2.html" selector=".mx" title="MVP development animation" /> : <img
                      alt={`${service.title} — Zentrix Infotech`}
                      src={service.image}
                      className={`${isFullBanner ? 'object-contain' : 'object-cover'} w-full h-full`}
                      style={{ position: 'absolute', height: '100%', width: '100%', left: '0', top: '0', right: '0', bottom: '0', color: 'transparent' }}
                    />}
                  </div>
                </div>
              </div>
            </div>

            {/* App Development: custom process section directly below the hero */}
            {isAppDev && (
              <div id="previous-work" className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
                <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x px-4 sm:px-8 py-8 sm:py-12">
                  <AppDevelopmentShowcase />
                </div>
              </div>
            )}

            {/* Section 1: Our Previous Work */}
            {displayPreviousWork && (
              <div id="previous-work" className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
                <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x px-4 sm:px-8 py-8 sm:py-12">
                  {service.slug === 'web-development' ? (
                    <WebDevelopmentProjectsCarousel />
                  ) : service.slug === 'video-shoot-editing' ? (
                    <VideoWorkCarousel />
                  ) : service.slug === 'software-development' ? (
                    <SoftwareDevelopmentShowcase />
                  ) : service.slug === 'digital-marketing/ads-management' ? (
                    <AdsManagementShowcase />
                  ) : service.slug === 'digital-marketing/social-media-optimization' ? (
                    <InstagramProfileShowcase />
                  ) : (
                    <PreviousWorkCarousel projects={service.previousWork} />
                  )}
                </div>
              </div>
            )}
            {displayImpact && (
              <div id="impact-of-work" className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
              <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x px-4 sm:px-8 py-8 sm:py-12">
                <div className="w-full flex flex-col gap-8">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-bold text-navTextHover font-headingfont">
                      {service.impact?.badge || 'Measurable Outcomes'}
                    </span>
                    <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-textHeading font-headingfont mt-1">
                      {service.impact?.title || 'Impact of Work on Clients'}
                    </h2>
                    <p className="font-bodyfont text-sm sm:text-base text-textDescription mt-1 max-w-[48rem]">
                      {service.impact?.description || 'We engineer for quantifiable business outcomes — higher customer conversions, faster platform performance, and verified ROI.'}
                    </p>
                  </div>

                  {/* Impact Metrics Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {impactMetrics.map(([value, label, description]) => (
                      <div key={`${value}-${label}`} className="border border-border bg-cardBg rounded-xl sm:rounded-2xl p-4 sm:p-6 flex flex-col gap-1 shadow-sm">
                        <span className="text-2xl sm:text-4xl font-black text-navTextHover font-headingfont">{value}</span>
                        <span className="text-xs sm:text-sm font-semibold text-textHeading font-headingfont">{label}</span>
                        <span className="text-[11px] sm:text-xs text-textDescription font-bodyfont">{description}</span>
                      </div>
                    ))}
                  </div>

                  {/* Client Testimonial Card */}
                  <div className="border border-border bg-cardBg/70 rounded-2xl p-5 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-[#56e6ef]/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="flex flex-col gap-3 max-w-[50rem]">
                      <div className="flex items-center gap-1 text-[#F5A623]">
                        {[...Array(5)].map((_, i) => (
                          <svg key={i} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                          </svg>
                        ))}
                      </div>
                      <p className="font-bodyfont text-sm sm:text-base italic text-textHeading leading-relaxed">
                        &ldquo;Partnering with Zentrix Infotech completely redefined how our brand performs online. From technical architecture planning to launch, the delivery was spotless, and we saw a direct 3x spike in qualified customer inquiries within 30 days of release.&rdquo;
                      </p>
                      <div className="flex items-center gap-3 pt-1">
                        <div className="w-10 h-10 rounded-full bg-[#56e6ef]/20 border border-[#56e6ef]/40 flex items-center justify-center text-navTextHover font-bold text-sm">
                          TB
                        </div>
                        <div>
                          <p className="text-sm font-bold text-textHeading font-headingfont">The Buyzaar Mart</p>
                          <p className="text-xs text-textDescription font-bodyfont">Retail &amp; E-Commerce Enterprise</p>
                        </div>
                      </div>
                    </div>
                    <Link
                      href={service.ctaHref}
                      className="CTA-Button whitespace-nowrap text-white font-semibold text-xs sm:text-sm px-5 py-2.5 rounded-xl shadow-md self-start sm:self-center shrink-0"
                    >
                      Work With Us →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Content & Table of Contents Section */}
            <div className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
              <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x px-4 sm:px-8 py-8 sm:py-14">
                <div className="w-full flex flex-col lg:flex-row items-start gap-10 lg:gap-14 xl:gap-20">
                  
                  {/* Sticky Table of Contents (Desktop) */}
                  <aside className="hidden lg:block w-60 xl:w-72 shrink-0 sticky top-32 self-start pr-4">
                    <nav aria-label="Table of Contents" className="w-full">
                      <p className="font-headingfont text-xl sm:text-2xl font-bold text-textHeading mb-4 tracking-tight">
                        Table of Content
                      </p>
                      <ul className="space-y-1 spotlight-line border-l pl-0 list-none m-0 p-0 font-bodyfont text-sm">
                        {service.toc.map((item) => (
                          <li key={item.id} className="relative">
                            {activeSection === item.id && (
                              <span className="absolute -left-[1px] top-0 bottom-0 w-[2px] bg-navTextHover rounded-full"></span>
                            )}
                            <a
                              href={`#${item.id}`}
                              className={`block py-1.5 transition-colors duration-200 leading-snug pl-4 ${
                                activeSection === item.id
                                  ? 'text-navTextHover font-semibold'
                                  : 'text-textDescription hover:text-textHeading'
                              }`}
                            >
                              {item.title}
                            </a>
                            {item.sub && (
                              <ul className="space-y-1 pl-3 list-none m-0">
                                {item.sub.map((subItem) => (
                                  <li key={subItem.id} className="relative">
                                    {activeSection === subItem.id && (
                                      <span className="absolute -left-[13px] top-0 bottom-0 w-[2px] bg-navTextHover rounded-full"></span>
                                    )}
                                    <a
                                      href={`#${subItem.id}`}
                                      className={`block py-1 transition-colors duration-200 leading-snug pl-4 text-xs ${
                                        activeSection === subItem.id
                                          ? 'text-navTextHover font-semibold'
                                          : 'text-textDescription hover:text-textHeading'
                                      }`}
                                    >
                                      {subItem.title}
                                    </a>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </aside>

                  {/* Main Content Area */}
                  <div className="flex-1 min-w-0 w-full pr-2 sm:pr-6 lg:pr-12 xl:pr-16">
                    
                    {/* Mobile Table of Contents */}
                    <div className="lg:hidden mb-8 p-4 rounded-xl border border-border bg-cardBg/50">
                      <nav aria-label="Table of Contents" className="w-full">
                        <p className="font-headingfont text-xl sm:text-2xl font-bold text-textHeading mb-4 tracking-tight">
                          Table of Content
                        </p>
                        <ul className="space-y-1 spotlight-line border-l pl-0 list-none m-0 p-0 font-bodyfont text-sm">
                          {service.toc.map((item) => (
                            <li key={item.id} className="relative">
                              {activeSection === item.id && (
                                <span className="absolute -left-[1px] top-0 bottom-0 w-[2px] bg-navTextHover rounded-full"></span>
                              )}
                              <a
                                href={`#${item.id}`}
                                className={`block py-1.5 transition-colors duration-200 leading-snug pl-4 ${
                                  activeSection === item.id
                                    ? 'text-navTextHover font-semibold'
                                    : 'text-textDescription hover:text-textHeading'
                                }`}
                              >
                                {item.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    </div>

                    <article className="w-full font-bodyfont">
                      <div className="prose prose-lg dark:prose-invert max-w-none text-textHeading font-bodyfont">
                        
                        {/* Overview Section */}
                        <div id="overview" className="scroll-mt-36">
                          {service.sections.intro}
                        </div>

                        {dashboard && <section id="marketing-dashboard" className="mt-12 scroll-mt-36">{dashboard}</section>}
                        {service.sections.marketingDashboard && (
                          <section id="marketing-dashboard" className="mt-12 scroll-mt-36">
                            <h2 className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 text-textHeading tracking-tight">
                              Marketing Dashboard
                            </h2>
                            {service.sections.marketingDashboard}
                          </section>
                        )}
                        {service.sections.whatWeProvide && (
                          <section id="what-we-provide" className="mt-12 scroll-mt-36">
                            <h2 className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 text-textHeading tracking-tight">
                              What We Provide
                            </h2>
                            {service.sections.whatWeProvide}
                          </section>
                        )}
                        {service.sections.whyZentrix && (
                          <section id="why-zentrix" className="mt-12 scroll-mt-36">
                            <h2 className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mb-4 text-textHeading tracking-tight">
                              Why Choose Zentrix
                            </h2>
                            {service.sections.whyZentrix}
                          </section>
                        )}
                        {marketingContent}

                        {/* The Challenge Section */}
                        <h2
                          id="the-challenge"
                          className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-12 mb-4 text-textHeading tracking-tight scroll-mt-36"
                        >
                          The Challenge
                        </h2>
                        {service.sections.theChallenge}

                        {/* What We Deliver Section */}
                        <h2
                          id="what-we-deliver"
                          className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-12 mb-4 text-textHeading tracking-tight scroll-mt-36"
                        >
                          What We Deliver
                        </h2>
                        <p className="font-bodyfont text-base sm:text-lg leading-relaxed text-textDescription mb-6">
                          Our end-to-end service package covers every critical phase of delivery:
                        </p>

                        {(service.sections.whatWeDeliver || service.sections.deliverables || []).map((deliv) => (
                          <div key={deliv.id} className={['video-editing', 'video-shoot-editing'].includes(service.slug) ? 'border border-border bg-cardBg rounded-xl p-5 sm:p-6 mb-4' : undefined}>
                            <h3
                              id={deliv.id}
                              className="font-headingfont text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight mt-8 mb-3 text-textHeading tracking-tight scroll-mt-36"
                            >
                              {deliv.title}
                            </h3>
                            <p className={`font-bodyfont text-base sm:text-lg leading-relaxed text-textDescription mb-6 ${['video-editing', 'video-shoot-editing'].includes(service.slug) ? 'whitespace-pre-line' : ''}`}>
                              {deliv.desc}
                            </p>
                          </div>
                        ))}

                        {/* Technology Section */}
                        <h2
                          id="technology"
                          className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-12 mb-4 text-textHeading tracking-tight scroll-mt-36"
                        >
                          Technology
                        </h2>
                        {service.sections.technology}

                        {/* Our Process Section */}
                        <h2
                          id="our-process"
                          className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-12 mb-4 text-textHeading tracking-tight scroll-mt-36"
                        >
                          Our Process
                        </h2>
                        <ul className="font-bodyfont my-4 space-y-3 text-base sm:text-lg text-textDescription">
                          {service.sections.ourProcess.map((proc, idx) => (
                            <li key={idx} className="leading-relaxed">
                              <strong className="font-bold text-textHeading">{proc.step}: </strong>
                              {proc.desc}
                            </li>
                          ))}
                        </ul>

                        {/* Quote Block */}
                        <blockquote className="font-bodyfont text-lg sm:text-xl pl-5 py-3 font-normal border-l-4 border-navTextHover italic my-8 text-textHeading bg-cardBg/60 border-y border-r border-border rounded-r-2xl shadow-sm">
                          &ldquo;{service.quote}&rdquo;
                        </blockquote>

                        {/* Standards & Support Section */}
                        <h2
                          id="standards-support"
                          className="font-headingfont text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight mt-12 mb-4 text-textHeading tracking-tight scroll-mt-36"
                        >
                          Standards &amp; Support
                        </h2>
                        {service.sections.standards}
                      </div>
                    </article>
                  </div>
                </div>
              </div>
            </div>

            {/* Explore Other Services Header */}
            <div className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
              <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x px-4 sm:px-8 py-8 sm:py-12">
                <ServiceExploreCarousel currentService={service.slug} />
              </div>
            </div>
            <div className="hidden" aria-hidden="true" />

            {/* Mobile Other Services */}
            <div className="hidden">
              {otherServices.slice(0, 4).map((item) => (
                <div key={item.slug} className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
                  <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x p-0">
                    <div className="PostCard group relative list-none h-full bg-cardBg border border-border rounded-2xl sm:rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none">
                      <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-[#56e6ef]/25 via-[#6cedf4]/12 to-transparent pointer-events-none"></div>
                      <Link
                        className="relative z-10 flex flex-col gap-3.5 h-full p-3 sm:p-5 lg:p-6 text-textHeading group justify-between"
                        href={`/services/${item.slug}`}
                      >
                        <div className="border border-border bg-cardBg w-full aspect-[2/1] rounded-xl sm:rounded-2xl p-1 sm:p-1.5 transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(86,230,239,0.18)]">
                          <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden relative bg-cardBg">
                            <img
                              alt={item.title}
                              src={item.image}
                              className="object-cover w-full h-full"
                              style={{ position: 'absolute', height: '100%', width: '100%', left: 0, top: 0, right: 0, bottom: 0, color: 'transparent' }}
                            />
                          </div>
                        </div>
                        <div className="flex flex-col gap-2 flex-1 justify-between px-1 sm:px-0 pt-0.5 sm:pt-0">
                          <div className="flex flex-col gap-1">
                            <small className="font-bodyfont text-xs sm:text-sm text-textDescription font-medium">
                              {item.timeline}
                            </small>
                            <h3 className="font-headingfont text-xl sm:text-3xl font-bold leading-snug tracking-tight text-textHeading line-clamp-2">
                              {item.title}
                            </h3>
                            <p className="font-bodyfont text-textDescription text-xs sm:text-sm leading-relaxed line-clamp-3">
                              {item.shortDesc}
                            </p>
                          </div>
                          <div className="pt-2 flex items-center justify-between gap-2 font-bodyfont">
                            <span className="min-w-0 truncate text-xs font-semibold px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-border text-textDescription bg-cardBg transition-all shadow-sm">
                              {item.category}
                            </span>
                            <span className="text-xs text-navTextHover font-semibold whitespace-nowrap flex-shrink-0">
                              Explore Service →
                            </span>
                          </div>
                        </div>
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Other Services Grid */}
            <div className="hidden">
              <div className="blueprint-row spotlight-line w-full flex justify-center relative border-b">
                <div className="spotlight-line w-10/12 xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] shrink-0 sm:border-x p-0">
                  <div className="grid grid-cols-2 lg:grid-cols-4">
                    {otherServices.slice(0, 4).map((item, idx) => (
                      <div
                        key={item.slug}
                        className={`h-full spotlight-line border-r ${
                          idx === 3 ? 'lg:border-r-0' : ''
                        }`}
                      >
                        <div className="PostCard group relative list-none h-full bg-cardBg border border-border rounded-2xl sm:rounded-3xl overflow-hidden transition-all duration-300 flex flex-col shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none">
                          <div className="absolute inset-0 z-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-[#56e6ef]/25 via-[#6cedf4]/12 to-transparent pointer-events-none"></div>
                          <Link
                            className="relative z-10 flex flex-col gap-3.5 h-full p-3 sm:p-5 lg:p-6 text-textHeading group justify-between"
                            href={`/services/${item.slug}`}
                          >
                            <div className="border border-border bg-cardBg w-full aspect-[2/1] rounded-xl sm:rounded-2xl p-1 sm:p-1.5 transition-all duration-300 group-hover:shadow-[0_0_20px_rgba(86,230,239,0.18)]">
                              <div className="w-full h-full rounded-lg sm:rounded-xl overflow-hidden relative bg-cardBg">
                                <img
                                  alt={item.title}
                                  src={item.image}
                                  className="object-cover w-full h-full"
                                  style={{ position: 'absolute', height: '100%', width: '100%', left: 0, top: 0, right: 0, bottom: 0, color: 'transparent' }}
                                />
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 flex-1 justify-between px-1 sm:px-0 pt-0.5 sm:pt-0">
                              <div className="flex flex-col gap-1">
                                <small className="font-bodyfont text-xs sm:text-sm text-textDescription font-medium">
                                  {item.timeline}
                                </small>
                                <h3 className="font-headingfont text-xl sm:text-3xl font-bold leading-snug tracking-tight text-textHeading line-clamp-2">
                                  {item.title}
                                </h3>
                                <p className="font-bodyfont text-textDescription text-xs sm:text-sm leading-relaxed line-clamp-3">
                                  {item.shortDesc}
                                </p>
                              </div>
                              <div className="pt-2 flex items-center justify-between gap-2 font-bodyfont">
                                <span className="min-w-0 truncate text-xs font-semibold px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full border border-border text-textDescription bg-cardBg transition-all shadow-sm">
                                  {item.category}
                                </span>
                                <span className="text-xs text-navTextHover font-semibold whitespace-nowrap flex-shrink-0">
                                  Explore Service →
                                </span>
                              </div>
                            </div>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
