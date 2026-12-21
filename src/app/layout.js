import './globals.css';
import defaults from '@/lib/siteMetadata.json';
import { cache } from 'react';
import SiteChrome from '@/components/SiteChrome';

export const metadata = {
    metadataBase: new URL('https://www.zentrixinfotech.com'),
    title: 'Zentrix Infotech — Powering Businesses with Tech',
    description: 'Zentrix Infotech builds websites, mobile apps and ordering platforms for businesses across India. Fixed-price quotes and published rates.',
    keywords: 'web development,app development,UI/UX design,custom website,React,Next.js,digital transformation,Zentrix Infotech,landing page design',
    authors: [{ name: 'Zentrix Infotech', url: 'https://www.zentrixinfotech.com' }],
    icons: {
        icon: [
            { url: '/favicon.svg', type: 'image/svg+xml' },
            { url: '/favicon-96x96.png', type: 'image/png', sizes: '96x96' },
        ],
        shortcut: '/favicon.svg',
        apple: '/apple-touch-icon.png',
    },
    openGraph: {
        title: 'Zentrix Infotech — Powering Businesses with Tech',
        description: 'We build custom websites, apps, and digital experiences that help businesses grow. Expert web development, app development, and UI/UX design services.',
        url: 'https://www.zentrixinfotech.com',
        siteName: 'Zentrix Infotech',
        images: [{ url: '/og-image.png', width: 1200, height: 630 }],
        locale: 'en_US',
        type: 'website',
    },
};

export const viewport = {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
};

export default async function RootLayout({ children }) {
    const overrides = await publicContent();
    return ( <
        html lang = "en"
        className = "dark"
        data - scroll - behavior = "smooth" >
        <
        head >
        <
        script dangerouslySetInnerHTML = {
            {
                __html: `
              (function() {
                try {
                  var el = document.documentElement;
                  el.classList.add('dark');
                  el.classList.remove('light');
                  localStorage.setItem('theme', 'dark');
                } catch(e) {}
              })();
            `,
            }
        }
        /> <
        /head> <
        body className = "min-h-screen bg-background font-headingfont text-textHeading antialiased relative" >
        <
        SiteContent overrides = { overrides } > < SiteChrome > { children } < /SiteChrome></SiteContent >
        <
        /body> <
        /html>
    );
}