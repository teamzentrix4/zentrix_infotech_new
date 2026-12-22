'use client';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import LogoIntro from './LogoIntro';
import ConsultationPopup from './ConsultationPopup';

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <main id="main-content">{children}</main>;
  const hasInlineConsultationForm =
    pathname === '/moradabad' ||
    pathname === '/cities/moradabad' ||
    pathname === '/bareilly' ||
    pathname.startsWith('/bareilly/');
  return <><LogoIntro />{!hasInlineConsultationForm && <ConsultationPopup />}<Header /><main id="main-content">{children}</main><Footer /></>;
}
