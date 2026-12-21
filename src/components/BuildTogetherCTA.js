'use client';
import Link from 'next/link';

export default function BuildTogetherCTA() {
  return (
    <section aria-label="Grocery Platform CTA" className="w-full flex justify-center xxxs:my-8 sm:my-10 lg:my-12">
      <div className="w-10/12 xxxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px]">
        <div className="scroll-reveal relative overflow-hidden rounded-3xl border border-border bg-cardBg px-6 py-7 text-white shadow-2xl sm:px-9 sm:py-8 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:px-12 lg:py-9">
          {/* Background Image */}
          <img
            src="/assets/grocery-cta-bg.png"
            alt="Your Business Platform"
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover pointer-events-none"
          />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"></div>

          <div className="relative z-10 max-w-2xl text-left">
            <h2 className="font-headingfont font-bold text-2xl sm:text-3xl lg:text-4xl text-white tracking-tight leading-tight capitalize">
              So, What Should We Build Together?
            </h2>

            <p className="mt-2 font-bodyfont text-gray-200 text-sm sm:text-base leading-relaxed">
              Whether you have a clear plan or just an idea, tell us what you’re thinking. We’ll help you figure out the right way to bring it to life.
            </p>
          </div>

          <div className="relative z-10 mt-6 flex flex-wrap items-center gap-3 shrink-0 lg:mt-0">
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-white hover:bg-gray-100 text-black font-headingfont font-bold text-sm transition-all duration-200 shadow-xl hover:scale-105 active:scale-95"
            >
              Book A Consultation Call
            </Link>
            <a
              href="https://wa.me/916397036898?text=Hi%20Zentrix%20Infotech,%20I%20would%20like%20to%20discuss%20a%20project."
              target="_blank"
              rel="noopener noreferrer"
              className="whatsapp-cta inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20BA5A] text-white font-headingfont font-bold text-sm transition-all duration-200 shadow-xl hover:scale-105 active:scale-95"
            >
              <span>WhatsApp Us</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
