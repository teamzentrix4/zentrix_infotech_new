'use client';
import Image from 'next/image';

const sliderImages = [
  { src: '/images/slider/buyzaar_mart.webp', alt: 'The Buyzaar Mart online grocery shopping platform designed by Zentrix Infotech' },
  { src: '/images/slider/ps_decor.webp', alt: 'PS Decor luxury wedding and event styling website designed by Zentrix Infotech' },
  { src: '/images/slider/mt_boss.webp', alt: 'MT BOSS on-demand home construction & worker booking app designed by Zentrix Infotech' },
  { src: '/images/slider/jigyasa_hospital.webp', alt: 'Jigyasa Hospital multi-specialty healthcare portal designed by Zentrix Infotech' },
  { src: '/images/slider/vasterior.webp', alt: 'Vasterior luxury interior & architectural design platform designed by Zentrix Infotech' },
  { src: '/images/slider/kairvi_resort.webp', alt: 'Kairvi Fort Resort regal heritage destination wedding estate designed by Zentrix Infotech' },
  { src: '/images/slider/herbsfox.webp', alt: 'HerbsFox organic Ayurvedic spices & herbs marketplace designed by Zentrix Infotech' },
  { src: '/images/slider/balprada_ashram.webp', alt: 'Balprada Ayurvedic Hospital & Research Center wellness website designed by Zentrix Infotech' },
  { src: '/images/slider/oracle_eye_hospital.webp', alt: 'Oracle Eye Hospital super specialty laser & retina care website designed by Zentrix Infotech' },
  { src: '/images/slider/pritha_healthcare.webp', alt: 'Pritha Health Care rehabilitation and medical welfare website designed by Zentrix Infotech' },
  { src: '/images/slider/alluring_glimpses.webp', alt: 'Alluring Glimpses spatial architecture and interior design portfolio designed by Zentrix Infotech' },
  { src: '/images/slider/kdedu.webp', alt: 'Kamla Devi Group of Institutions (KDEDU) campus admissions portal designed by Zentrix Infotech' },
];

export default function TopProjectsSlider() {
  return (
    <div className="imgSlider-4 w-full flex justify-center items-center mt-16 mb-10 sm:mt-20 sm:mb-12 md:mt-24 md:mb-16 lg:mt-24 lg:mb-16 xl:mt-28 xl:mb-20 overflow-x-hidden">
      <div className="mobile-marquee w-full overflow-hidden mask-gradient-x py-2 flex select-none">
        {/* Infinite Loop Track (duplicated twice for seamless animation) */}
        <div className="flex shrink-0 items-center animate-marquee-left gap-4 pr-4 sm:gap-6 sm:pr-6 xl:gap-8 xl:pr-8">
          {sliderImages.map((img, i) => (
            <div
              key={`track1-${i}`}
              className="relative shrink-0 w-[240px] aspect-[16/9] xs:w-[270px] sm:w-[320px] md:w-[360px] lg:w-[400px] xl:w-[440px] 2xl:w-[480px] rounded-2xl sm:rounded-3xl border-2 sm:border-[3px] lg:border-4 border-border overflow-hidden bg-[#0A0A0A] flex items-center justify-center shadow-lg group"
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={480}
                height={270}
                sizes="(max-width: 424px) 240px, (max-width: 639px) 270px, (max-width: 767px) 320px, (max-width: 1023px) 360px, (max-width: 1279px) 400px, 480px"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading={i < 2 ? 'eager' : 'lazy'}
              />
            </div>
          ))}
          {sliderImages.map((img, i) => (
            <div
              aria-hidden="true"
              key={`track2-${i}`}
              className="relative shrink-0 w-[240px] aspect-[16/9] xs:w-[270px] sm:w-[320px] md:w-[360px] lg:w-[400px] xl:w-[440px] 2xl:w-[480px] rounded-2xl sm:rounded-3xl border-2 sm:border-[3px] lg:border-4 border-border overflow-hidden bg-[#0A0A0A] flex items-center justify-center shadow-lg group"
            >
              <Image
                src={img.src}
                alt={img.alt}
                width={480}
                height={270}
                sizes="(max-width: 424px) 240px, (max-width: 639px) 270px, (max-width: 767px) 320px, (max-width: 1023px) 360px, (max-width: 1279px) 400px, 480px"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
