'use client';

import { useCallback, useMemo, useRef } from 'react';
import Link from 'next/link';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { servicesData } from '@/lib/servicesData';
import { servicesNavConfig } from '@/components/NavServicesDropdown';

const NAV_SERVICE_SLUGS = servicesNavConfig
  .flatMap(service => [service, ...(service.children || [])])
  .map(service => service.href.slice('/services/'.length));
export default function ServiceExploreCarousel({ currentService, catalog }) {
  const services = useMemo(
    () => catalog ? catalog.filter(item => servicesData[item.href?.slice(10)]).map(item => ({ ...item, ...servicesData[item.href.slice(10)] })) : NAV_SERVICE_SLUGS.map((slug) => servicesData[slug]).filter((service) => service && service.slug !== currentService),
    [currentService, catalog]
  );
  const autoplay = useRef(Autoplay({ breakpoints: { '(prefers-reduced-motion: reduce)': { active: false } }, delay: 3800, stopOnInteraction: false, stopOnMouseEnter: false }));
  const [emblaRef] = useEmblaCarousel(
    { loop: true, align: 'start', dragFree: true, skipSnaps: false },
    [autoplay.current]
  );
  const pause = useCallback(() => autoplay.current.stop(), []);
  const resume = useCallback(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) autoplay.current.play();
  }, []);
  const onBlur = useCallback((event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) resume();
  }, [resume]);

  if (!services.length) return null;
  return (
    <section className="w-full" aria-labelledby="explore-services-heading">
      <div className="mb-6 flex flex-col gap-2 sm:mb-7">
        <p className="text-xs uppercase tracking-wider font-bold text-navTextHover font-headingfont">What we do</p>
        <h2 id="explore-services-heading" className="text-2xl sm:text-4xl font-bold tracking-tight text-textHeading font-headingfont">Explore Other Services</h2>
        <p className="max-w-2xl font-bodyfont text-sm sm:text-base text-textDescription">From strategy to launch, discover the specialist teams that can move your next idea forward.</p>
      </div>
      <div ref={emblaRef} onMouseEnter={pause} onMouseLeave={resume} onFocusCapture={pause} onBlurCapture={onBlur} className="overflow-hidden cursor-grab active:cursor-grabbing py-2 -my-2" aria-label="Services carousel. Hover or focus a service to pause automatic scrolling.">
        <div className="flex -ml-4 sm:-ml-5">
          {services.map((service) => (
            <div key={service.slug} className="min-w-0 shrink-0 grow-0 basis-[88%] pl-4 sm:basis-1/2 sm:pl-5 xl:basis-1/3">
              <Link href={service.href || `/services/${service.slug}`} className="group relative flex h-full min-h-[390px] flex-col overflow-hidden rounded-2xl border border-border bg-cardBg p-3 sm:p-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none transition-all duration-300 hover:-translate-y-1 hover:border-[#56e6ef] hover:shadow-[0_16px_35px_rgba(86,230,239,.18)]">
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-background">
                  <img src="/images/ServiceBGDark.webp" alt="" className="service-art-image absolute inset-0 hidden h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 dark:block" loading="lazy" />
                  <img src="/images/ServiceBGLight.webp" alt="" className="service-art-image absolute inset-0 block h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 dark:hidden" loading="lazy" />
                  <div className="absolute inset-0 flex items-center justify-center p-4">
                    <span className="text-center font-clashdisplay text-2xl font-semibold leading-tight text-white drop-shadow-lg transition-colors duration-200 group-hover:text-navTextHover sm:text-3xl xl:text-4xl">{service.title}</span>
                  </div>
                </div>
                <div className="flex flex-1 flex-col px-1 pt-4">
                  <p className="font-bodyfont text-xs font-medium text-textDescription">{service.timeline}</p>
                  <h3 className="mt-1 font-headingfont text-xl sm:text-2xl font-bold tracking-tight text-textHeading group-hover:text-navTextHover">{service.title}</h3>
                  <p className="mt-2 line-clamp-3 font-bodyfont text-sm leading-relaxed text-textDescription">{service.shortDesc}</p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-4 font-headingfont text-xs font-semibold">
                    {service.category && <span className="min-w-0 truncate rounded-full border border-border bg-background px-2.5 py-1 text-textDescription">{service.category}</span>}
                    <span className="shrink-0 text-navTextHover">Explore <span className="inline-block transition-transform group-hover:translate-x-1">→</span></span>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
