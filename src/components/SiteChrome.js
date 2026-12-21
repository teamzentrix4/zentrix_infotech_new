'use client';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import CustomCursor from './CustomCursor';
import LogoIntro from './LogoIntro';
import ConsultationPopup from './ConsultationPopup';

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <main id="main-content">{children}</main>;
  return <><LogoIntro />{pathname !== '/moradabad' && <ConsultationPopup />}<CustomCursor /><Header /><main id="main-content">{children}</main><Footer /></>;
}
