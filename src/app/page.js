import HeroSection from '@/components/HeroSection';
import ClientLogosMarquee from '@/components/ClientLogosMarquee';
import ServicesSection from '@/components/ServicesSection';
import ProductsSection from '@/components/ProductsSection';
import ProcessSection from '@/components/ProcessSection';
import PortfolioSection from '@/components/PortfolioSection';
import TestimonialsSection from '@/components/TestimonialsSection';
import FAQSection from '@/components/FAQSection';

export async function generateMetadata(_props, parent) {
  const inherited = await parent;
  const title = 'Zentrix Infotech';

  return {
    title: { absolute: title },
    openGraph: {
      ...inherited.openGraph,
      title,
      siteName: title,
      url: 'https://www.zentrixinfotech.com',
    },
    twitter: { ...inherited.twitter, title },
  };
}

export default function Home() {
  return (
    <div className="flex flex-col items-center w-full font-headingfont bg-background text-textHeading relative transition-all duration-200">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Client Logos Continuous Reverse Marquee */}
      <ClientLogosMarquee />

      {/* 4. Services Section */}
      <ServicesSection />

      {/* 6. Built By Us / Products Section */}
      <ProductsSection />

      {/* 7. How We Build It / 6-Step Process */}
      <ProcessSection />

      {/* 8. Selected Work / Portfolio Section */}
      <PortfolioSection />

      {/* 9. Call To Action Banner */}

      {/* 10. Testimonials 3-Column Wall */}
      <TestimonialsSection />

      {/* 11. Frequently Asked Questions Accordion */}
      <FAQSection />
    </div>
  );
}
