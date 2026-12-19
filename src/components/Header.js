'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DesktopServicesDropdown, MobileServicesAccordion, servicesNavConfig } from './NavServicesDropdown';

export default function Header() {
  const [theme, setTheme] = useState('dark');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();
  const [menuSearch, setMenuSearch] = useState('');
  const panelRef = useRef(null);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) {
      setMenuSearch('');
      return;
    }
    const dismissOutside = (event) => {
      if (!panelRef.current?.contains(event.target) && !menuButtonRef.current?.contains(event.target)) {
        setMobileMenuOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const handleResize = () => { if (desktop.matches) setMobileMenuOpen(false); };
    document.addEventListener('pointerdown', dismissOutside);
    document.addEventListener('keydown', handleKey);
    desktop.addEventListener('change', handleResize);
    return () => {
      document.removeEventListener('pointerdown', dismissOutside);
      document.removeEventListener('keydown', handleKey);
      desktop.removeEventListener('change', handleResize);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    // Check local storage or document class
    const saved = localStorage.getItem('theme');
    if (saved === 'light') {
      setTheme('light');
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    } else {
      setTheme('dark');
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (theme === 'dark') {
      setTheme('light');
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('theme', 'light');
    } else {
      setTheme('dark');
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    }
  };

  const navItems = [
    { name: 'Home', href: '/' },
    { name: 'Services', href: '/services' },
    { name: 'Products', href: '/products' },
    { name: 'Projects', href: '/projects' },
    { name: 'Blog', href: '/blog' },
    { name: 'About Us', href: '/about' },
  ];

  const isLinkActive = (href) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const query = menuSearch.trim().toLowerCase();
  const showContact = 'contact us'.includes(query);
  const searchResults = query ? [
    ...navItems.filter((item) => item.href !== '/services'),
    { name: 'All Services Overview', href: '/services' },
    ...servicesNavConfig.flatMap((item) => [item, ...(item.children || [])]),
  ].filter((item) => item.name.toLowerCase().includes(query)) : [];

  // Only the primary landing pages use a transparent header. Nested/detail
  // routes intentionally keep the regular solid navigation treatment.
  const transparentRoutes = ['/', '/services', '/products', '/projects', '/about', '/about-us', '/contact'];
  const isTransparentNav = transparentRoutes.includes(pathname);
  // These pages start with a visual hero, so the navigation should sit on top
  // of that artwork rather than reserve a separate dark strip above it.
  const isOverlayNav = ['/contact'].includes(pathname);
  const isAboutPage = ['/about', '/about-us'].includes(pathname);
  const isHomePage = pathname === '/';

  return (
    <header
      className={`site-header w-full ${isHomePage ? 'home-header' : ''} ${isOverlayNav ? 'absolute' : isAboutPage ? 'fixed' : 'sticky'} top-0 z-50 transition-all duration-300 flex flex-col justify-between items-center ${
        isTransparentNav
          ? 'bg-transparent border-b border-transparent py-2 sm:py-2.5 xl:py-3'
          : `bg-white dark:bg-black border-b border-border/20 dark:border-white/10 py-3 sm:py-4 lg:py-5 ${
              isScrolled ? 'shadow-[0_4px_30px_rgba(0,0,0,0.5)]' : ''
            }`
      }`}
    >
      <div
        className={`navbar relative w-10/12 mx-auto flex flex-row justify-between items-center xxxs:w-11/12 xxs:w-11/12 xs:w-10/12 sm:w-11/12 md:w-10/12 2xl:max-w-[1440px] ${
          isTransparentNav
            ? 'rounded-2xl border border-black/10 bg-white/55 px-3 py-3 backdrop-blur-md dark:border-white/15 dark:bg-black/55 lg:border-transparent lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none'
            : ''
        }`}
      >
        {/* Zentrix Logo */}
        <div className="flex justify-center items-center">
          <Link id="nav-logo-container" aria-label="Go to homepage" href="/" className="flex items-center transition-opacity duration-300">
            {/* Dark mode logo */}
            <img
              id="nav-logo-slot-dark"
              className="hidden dark:block xxxs:h-7 xxs:h-8 xs:h-9 sm:h-9 lg:h-10 xl:h-11 w-auto object-contain"
              src="/images/zentrix-logo-white.png"
              width="232"
              height="56"
              alt="Zentrix Infotech Logo - Home"
            />
            {/* Light mode logo */}
            <img
              id="nav-logo-slot-light"
              className="block dark:hidden xxxs:h-7 xxs:h-8 xs:h-9 sm:h-9 lg:h-10 xl:h-11 w-auto object-contain"
              src="/images/zentrix-logo.png"
              width="232"
              height="56"
              alt="Zentrix Infotech Logo - Home"
            />
          </Link>
        </div>

        {/* Desktop Nav */}
        <nav
          aria-label="Main navigation"
          className="flex flex-row justify-around items-center border border-navBorder rounded-xl text-navText text-lg gap-1 p-2 bg-[rgba(var(--nav-bg),0.3)] bg-clip-padding backdrop-filter backdrop-blur-md xxxs:hidden sm:hidden lg:text-sm lg:flex lg:p-1 xl:text-lg xl:p-2"
        >
          {navItems.map((item) => {
            if (item.name === 'Services') {
              return <DesktopServicesDropdown key={item.href} />;
            }
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                className={`flex justify-center items-center whitespace-nowrap px-3 py-2 rounded-lg transition-all duration-200 hover:cursor-pointer xl:px-5 2xl:px-6 ${
                  active
                    ? 'font-bold text-navTextHover bg-navBtnsBG shadow-sm'
                    : 'font-semibold text-textHeading hover:text-navTextHover'
                }`}
                href={item.href}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right CTA & Controls */}
        <div className="flex flex-row justify-between items-center gap-3 xxxs:gap-2 xxs:gap-2 xs:gap-3 sm:gap-3">
          {/* Theme Toggle Button */}
          <button
            onClick={toggleTheme}
            className="hidden lg:flex border border-border rounded-lg p-2 items-center justify-center hover:cursor-pointer bg-[rgba(var(--nav-bg),0.5)] bg-clip-padding backdrop-filter backdrop-blur-md lg:p-2 lg:h-9 lg:w-9 xl:h-12 xl:w-12 xl:p-3 text-textHeading hover:text-navTextHover transition-colors"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sun h-5 w-5 xxxs:h-4 xxxs:w-4 xl:w-5 xl:h-5 text-[#F5A623]">
                <circle cx="12" cy="12" r="4"></circle>
                <path d="M12 2v2"></path>
                <path d="M12 20v2"></path>
                <path d="m4.93 4.93 1.41 1.41"></path>
                <path d="m17.66 17.66 1.41 1.41"></path>
                <path d="M2 12h2"></path>
                <path d="M20 12h2"></path>
                <path d="m6.34 17.66-1.41 1.41"></path>
                <path d="m19.07 4.93-1.41 1.41"></path>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-moon h-5 w-5 xxxs:h-4 xxxs:w-4 xl:w-5 xl:h-5 text-[#56e6ef]">
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
              </svg>
            )}
          </button>

          {/* Mobile Menu Hamburger */}
          <button
            ref={menuButtonRef}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="border border-border rounded-lg p-2 flex items-center justify-center hover:cursor-pointer bg-[rgba(var(--nav-bg),0.5)] bg-clip-padding backdrop-filter backdrop-blur-md lg:p-2 lg:h-9 lg:w-9 xl:h-12 xl:w-12 xl:p-3 lg:hidden text-textHeading"
            aria-label="Toggle navigation menu"
            aria-controls="mobile-navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 xxxs:h-4 xxxs:w-4 text-textHeading">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-menu h-5 w-5 xxxs:h-4 xxxs:w-4 text-textHeading">
                <path d="M4 5h16"></path>
                <path d="M4 12h16"></path>
                <path d="M4 19h16"></path>
              </svg>
            )}
          </button>

          {/* Desktop Contact Us Button */}
          <div className="flex justify-center items-center xxxs:hidden sm:hidden lg:flex">
            <div className="w-full flex justify-center items-center lg:text-sm xl:text-lg xl:h-12">
              <Link className="h-full w-full" href="/contact">
                <div className="CTA-Button header-contact-button h-full w-full flex justify-center items-center whitespace-nowrap font-semibold transition-all duration-300 text-white px-6 py-3 rounded-lg xl:px-6 xl:py-2 xxxs:py-2 sm:py-2 lg:px-4 lg:py-2">
                  Contact Us
                </div>
              </Link>
            </div>
          </div>
        </div>
      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <nav ref={panelRef} id="mobile-navigation" aria-label="Mobile navigation" className="mobile-navigation lg:hidden">
          <label className="mobile-menu-search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
            <input type="search" aria-label="Search pages and services" placeholder="Search pages & services" value={menuSearch} onChange={(event) => setMenuSearch(event.target.value)} />
          </label>
          <button type="button" role="switch" aria-label="Dark mode" aria-checked={theme === 'dark'} onClick={toggleTheme} className="mobile-menu-theme">
            Dark mode <span className="mobile-theme-track" aria-hidden="true" />
          </button>
          {(query ? searchResults : navItems).map((item) => {
            if (item.name === 'Services') {
              return (
                <MobileServicesAccordion
                  key={item.href}
                  onItemClick={() => setMobileMenuOpen(false)}
                />
              );
            }
            const active = isLinkActive(item.href);
            return (
              <Link
                key={item.href}
                aria-current={pathname === item.href ? 'page' : undefined}
                onClick={() => setMobileMenuOpen(false)}
                className={`mobile-menu-link px-4 py-2 rounded-lg font-semibold transition-all ${
                  active
                    ? 'text-navTextHover bg-navBtnsBG'
                    : 'text-textHeading hover:text-navTextHover hover:bg-white/5'
                }`}
                href={item.href}
              >
                {item.name}
              </Link>
            );
          })}
          {query && !searchResults.length && !showContact && <p className="px-4 py-3 text-sm text-textDescription" role="status">No matching pages or services.</p>}
          {showContact && (
            <div className="mt-2 border-t border-navBorder pt-2">
              <Link href="/contact" className="mobile-contact header-contact-button w-full justify-center" onClick={() => setMobileMenuOpen(false)}>
                Contact Us
              </Link>
            </div>
          )}
        </nav>
      )}
      </div>
    </header>
  );
}
