import './globals.css';
import defaults from '@/lib/siteMetadata.json';
import { cache } from 'react';
import SiteChrome from '@/components/SiteChrome';
import { SiteContent } from '@/components/cms/SiteContent';
import { loadSiteContent } from '@/lib/siteContentStore';

export const dynamic = 'force-dynamic';

const publicContent = cache(() => loadSiteContent().catch(error => {
  console.error('Website content is unavailable:', error.message);
  return {};
}));

export async function generateMetadata() {
  const overrides = await publicContent();
  return {
    metadataBase: new URL('https://www.zentrixinfotech.com'),
    ...defaults,
    ...overrides['Site metadata'],
  };
}

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default async function RootLayout({ children }) {
  const overrides = await publicContent();

  return (
    <html lang="en" className="dark" data-scroll-behavior="smooth">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var el = document.documentElement;
                  if (theme === 'light') {
                    el.classList.remove('dark');
                    el.classList.add('light');
                  } else {
                    el.classList.add('dark');
                    el.classList.remove('light');
                  }
                } catch (error) {}
              })();
            `,
          }}
        />
      </head>
      <body className="min-h-screen bg-background font-headingfont text-textHeading antialiased relative">
        <SiteContent overrides={overrides}>
          <SiteChrome>{children}</SiteChrome>
        </SiteContent>
      </body>
    </html>
  );
}
