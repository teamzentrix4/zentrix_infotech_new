'use client';
import { usePathname } from 'next/navigation';
import Header from './Header';
import Footer from './Footer';
import LogoIntro from './LogoIntro';

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return <main id="main-content">{children}</main>;
  return <><LogoIntro /><Header /><main id="main-content">{children}</main><Footer /></>;
}
