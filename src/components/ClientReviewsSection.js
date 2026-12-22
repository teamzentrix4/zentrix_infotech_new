'use client';

import { useState, useRef } from 'react';
import CLIENT_REVIEWS from '@/lib/clientReviews';

function initials(name) {
  const cleanName = name.replace(/^(Mrs|Mr|Dr)\.?\s*/i, '').trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0]?.slice(0, 2) || '').toUpperCase();
}

export function ClientReviewCard({ review, className = '' }) {
  if (!review) return null;
  return (
    <figure className={`border border-border bg-cardBg shadow-none group relative w-full flex flex-col justify-between items-start rounded-3xl p-5 sm:p-6 transition-all duration-300 gap-5 overflow-hidden hover:border-[#56e6ef]/60 ${className}`}>
      <blockquote className="w-full text-textDescription font-bodyfont text-xs sm:text-sm leading-relaxed">&ldquo;{review.text}&rdquo;</blockquote>
      <figcaption className="w-full flex flex-row gap-3 items-center pt-4 border-t border-border">
        <span aria-hidden="true" className="w-10 h-10 flex justify-center items-center rounded-full bg-[#56e6ef] text-white text-sm font-bold flex-shrink-0">{initials(review.name)}</span>
        <span className="flex flex-col justify-center items-start leading-tight">
          <span className="text-sm sm:text-base font-bold font-headingfont text-textHeading">{review.name}</span>
          <span className="text-[11px] sm:text-xs font-bodyfont text-textDescription">{review.company}</span>
        </span>
      </figcaption>
    </figure>
  );
}

export default function ClientReviewsSection({ reviews = CLIENT_REVIEWS, title = 'See What Our Clients Say', description = 'Remarkable stories that showcase the magic of collaboration and shared success!', id = 'client-reviews' }) {
  const [tapPaused, setTapPaused] = useState(false);
  const lastPointerType = useRef('mouse');
  const col1Reviews = reviews.filter((_, index) => index % 3 === 0);
  const col2Reviews = reviews.filter((_, index) => index % 3 === 1);
  const col3Reviews = reviews.filter((_, index) => index % 3 === 2);

  function handlePointerDown(event) {
    lastPointerType.current = event.pointerType || 'mouse';
  }

  function handleTapToggle() {
    if (lastPointerType.current === 'touch' || lastPointerType.current === 'pen') {
      setTapPaused((current) => !current);
    }
  }

  const pausedAttr = tapPaused ? 'true' : undefined;

  return (
    <section id={id} aria-labelledby={`${id}-heading`} className="sl-testimonial relative w-full flex flex-col justify-between items-center gap-12 my-14 xxxs:my-10 xxs:my-12 xs:my-14 sm:my-10 xl:gap-16 xl:my-16 2xl:my-20 2xl:gap-20">
      <div className="scroll-reveal w-full flex flex-col items-center">
        <div className="w-full max-w-[780px] flex flex-col justify-between items-start text-left sm:items-center sm:text-center gap-3.5 sm:gap-4 xxxs:w-11/12 xs:w-10/12 sm:w-9/12 md:w-8/12 lg:w-7/12">
          <div className="sl-testimonial-1-head-badge badge-glow self-start sm:self-auto flex flex-row justify-center gap-1.5 items-center py-1.5 px-3.5 sm:py-2 sm:px-4 bg-badgeBG rounded-full text-badgeText border border-badgeBorder text-xs sm:text-sm lg:text-[12px] xl:text-sm 2xl:text-[16px]">
            <p className="font-bold tracking-wide">TESTIMONIALS</p>
          </div>
          <h2 id={`${id}-heading`} className="sl-testimonial-1-head-heading text-left sm:text-center text-3xl xxs:text-3xl xs:text-4xl sm:text-[32px] md:text-[38px] lg:text-[42px] xl:text-5xl 2xl:text-[52px] font-bold 2xl:leading-tight tracking-tight text-textHeading">{title}</h2>
          <p className="sl-testimonial-1-head-description text-left sm:text-center w-full md:w-10/12 xl:max-w-[630px] text-sm xs:text-base sm:text-base lg:text-lg font-bodyfont text-textDescription 2xl:text-xl leading-relaxed">{description}</p>
        </div>
      </div>
      <div className="w-10/12 xxxs:w-11/12 md:w-10/12 xl:max-w-[1100px] 2xl:max-w-[1200px]">
        <div
          className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6 h-[680px] px-8 py-6 -mx-8 overflow-hidden testimonials-mask-y"
          onPointerDown={handlePointerDown}
          onClick={handleTapToggle}
        >
          <div className="flex flex-col group overflow-visible"><div data-paused={pausedAttr} className="flex flex-col gap-6 animate-scroll-up py-2">{[...col1Reviews, ...col1Reviews].map((review, index) => <ClientReviewCard key={`c1-${review.id}-${index}`} review={review} />)}</div></div>
          <div className="flex flex-col group overflow-visible"><div data-paused={pausedAttr} className="flex flex-col gap-6 animate-scroll-down py-2">{[...col2Reviews, ...col2Reviews].map((review, index) => <ClientReviewCard key={`c2-${review.id}-${index}`} review={review} />)}</div></div>
          <div className="hidden lg:flex flex-col group overflow-visible"><div data-paused={pausedAttr} className="flex flex-col gap-6 animate-scroll-up py-2">{[...col3Reviews, ...col3Reviews].map((review, index) => <ClientReviewCard key={`c3-${review.id}-${index}`} review={review} />)}</div></div>
        </div>
        <div
          className="mobile-marquee sm:hidden w-full overflow-hidden testimonials-mask-x py-6 px-4"
          onPointerDown={handlePointerDown}
          onClick={() => setTapPaused((current) => !current)}
        >
          <div data-paused={pausedAttr} className="flex gap-4 animate-scroll-left w-max">{[...reviews, ...reviews].map((review, index) => <div key={`mob-${review.id}-${index}`} aria-hidden={index >= reviews.length || undefined} className="w-[min(290px,76vw)] flex-shrink-0"><ClientReviewCard review={review} /></div>)}</div>
        </div>
      </div>
    </section>
  );
}
