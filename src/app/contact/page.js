'use client';
import ContactForm from '@/components/ContactForm';
import ContactDetails from '@/components/ContactDetails';
import { useState } from 'react';
import Link from 'next/link';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="flex flex-col items-center w-full font-headingfont bg-background text-textHeading relative transition-all duration-200">
      {/* Continue the hero grid behind the overlaid navigation; no separate black header band. */}
      <div className="absolute top-0 left-0 w-full h-[520px] z-0 pointer-events-none overflow-hidden">
        <img
          src="/HeroBG1.svg"
          alt=""
          role="presentation"
          className="w-full h-full object-cover object-top"
        />
      </div>
      {/* Ambient Corner Glows (Clean minimal gradient matching blog/reference) */}
      <img
        alt=""
        role="presentation"
        className="corner-art hero-bg-img-1 absolute -top-14 sm:-top-16 left-0 z-0 pointer-events-none h-auto w-[140px] xxs:w-[160px] xs:w-[190px] sm:w-[240px] md:w-[300px] lg:w-[360px] xl:w-[400px] min-[1440px]:w-[480px] 2xl:w-[540px]"
        style={{ '--corner-from-x': '-40px' }}
        src="/HeroLeftCornerBG.svg"
      />
      <img
        alt=""
        role="presentation"
        className="corner-art hero-bg-img-2 absolute -top-14 sm:-top-16 right-0 z-0 pointer-events-none h-auto w-[140px] xxs:w-[160px] xs:w-[190px] sm:w-[240px] md:w-[300px] lg:w-[360px] xl:w-[400px] min-[1440px]:w-[480px] 2xl:w-[540px]"
        style={{ '--corner-from-x': '40px' }}
        src="/HeroRightCornerBG.svg"
      />

      <div className="w-full relative z-10 flex flex-col items-center">
        <div className="w-full flex flex-col justify-between items-center gap-14 my-24 xxxs:my-14 xxxs:gap-10 xxs:my-16 xxs:gap-12 xs:my-20 sm:my-16 xl:gap-16 xl:my-28"><div className="reveal-up w-full flex justify-center" style={{ '--reveal-delay': '0s', '--reveal-y': '25px', '--reveal-duration': '0.65s' }}><div className="w-full max-w-[780px] flex flex-col justify-between items-start text-left sm:items-center sm:text-center gap-3.5 sm:gap-4 xxxs:w-11/12 xs:w-10/12 sm:w-9/12 md:w-8/12 lg:w-7/12"><div className="contact-head-badge badge-glow self-start sm:self-auto flex flex-row justify-center gap-1.5 items-center py-1.5 px-3.5 sm:py-2 sm:px-4 bg-badgeBG rounded-full text-badgeText border border-badgeBorder text-xs sm:text-sm lg:text-[12px] xl:text-sm 2xl:text-[16px] 2xl:px-6 2xl:py-4"><div className="flex justify-center items-center"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-mail w-3.5 h-3.5 sm:w-3 sm:h-3 2xl:w-4 2xl:h-4 text-badgeText flex-shrink-0" aria-hidden="true"><path d="m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7"></path><rect x="2" y="4" width="20" height="16" rx="2"></rect></svg></div><p>START HERE</p></div><h1 className="contact-head-heading text-left sm:text-center text-3xl xxs:text-3xl xs:text-4xl sm:text-[32px] md:text-[38px] lg:text-[42px] xl:text-5xl 2xl:text-[52px] font-bold 2xl:leading-tight tracking-tight">Tell us what you&#x27;re  <span className="block bg-headingGradient text-transparent bg-clip-text font-semibold">building</span></h1><p className="contact-head-description text-left sm:text-center w-full md:w-10/12 xl:max-w-[630px] text-sm xs:text-base sm:text-base lg:text-lg font-bodyfont text-textDescription 2xl:text-xl leading-relaxed">A rough idea is enough to start. We reply within two business days, and the first call is 30 minutes, free, with no obligation to go further.</p></div></div><div className="reveal-up w-10/12 xxxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 xl:max-w-[1240px] 2xl:max-w-[1440px]" style={{ '--reveal-delay': '0.15s', '--reveal-y': '25px', '--reveal-duration': '0.65s' }}><div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch"><ContactDetails /><div className="w-full lg:col-span-7 flex flex-col h-full"><div className="w-full h-full bg-cardBg border border-border rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:px-9 lg:py-6 flex flex-col justify-between gap-6 lg:gap-4 shadow-[0_8px_30px_rgb(0,0,0,0.06)] dark:shadow-none"><template data-dgst="BAILOUT_TO_CLIENT_SIDE_RENDERING"></template><div className="flex flex-col gap-1.5"><h2 className="font-headingfont font-bold text-2xl sm:text-3xl text-textHeading tracking-tight">What are you looking for?</h2><p className="font-bodyfont text-xs sm:text-sm text-textDescription">Share your requirement. We will help you choose the right way to build it.</p></div><ContactForm /></div></div></div></div></div>
      </div>
    </div>
  );
}
