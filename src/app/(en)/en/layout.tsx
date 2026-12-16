import type { Metadata } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import { EnHeader } from '@/components/en-header';
import { EnFooter } from '@/components/en-footer';
import { ScrollToTop } from '@/components/scroll-to-top';
import { JsonLd } from '@/components/json-ld';
import {
  DEFAULT_OG_IMAGE,
  EN_SITE_DESCRIPTION,
  EN_SITE_TITLE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: {
    default: EN_SITE_TITLE,
    template: '%s',
  },
  description: EN_SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  alternates: {
    canonical: '/en',
    languages: {
      en: '/en',
      'zh-CN': '/',
      'x-default': '/',
    },
  },
  openGraph: {
    title: EN_SITE_TITLE,
    description: EN_SITE_DESCRIPTION,
    url: '/en',
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    images: [
      {
        ...DEFAULT_OG_IMAGE,
        alt: EN_SITE_TITLE,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: EN_SITE_TITLE,
    description: EN_SITE_DESCRIPTION,
    images: ['/og-image.png'],
  },
};

export default function EnRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${SITE_URL}/en`,
    description: EN_SITE_DESCRIPTION,
    inLanguage: 'en',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="inig.ai English RSS"
          href="/en/rss.xml"
        />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="inig.ai RSS (Chinese)"
          href="/rss.xml"
          hrefLang="zh-CN"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
        <JsonLd data={websiteJsonLd} />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <EnHeader />
          <main className="flex-1">
            <div className="container mx-auto px-4">{children}</div>
          </main>
          <EnFooter />
          <ScrollToTop />
        </ThemeProvider>
      </body>
    </html>
  );
}
