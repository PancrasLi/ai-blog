import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import { EnHeader } from '@/components/en-header';
import { EnFooter } from '@/components/en-footer';
import { ScrollToTop } from '@/components/scroll-to-top';
import { SearchDialog } from '@/components/search-dialog';
import { JsonLd } from '@/components/json-ld';
import { getEnPosts } from '@/lib/en-posts';
import { getReadingStats } from '@/lib/posts';
import {
  DEFAULT_OG_IMAGE,
  EN_SITE_DESCRIPTION,
  EN_SITE_TITLE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';
import '@/styles/globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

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
  const searchPosts = getEnPosts().map((post) => ({
    slug: post.slug,
    title: post.metadata.title,
    summary: post.metadata.summary,
    tags: post.metadata.tags,
    date: post.metadata.date,
    minutes: getReadingStats(post.content).minutes,
  }));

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
      </head>
      <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
        <JsonLd data={websiteJsonLd} />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-card focus:ring-2 focus:ring-brand"
          >
            Skip to main content
          </a>
          <EnHeader />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <div className="container mx-auto px-4">{children}</div>
          </main>
          <EnFooter />
          <ScrollToTop label="Back to top" />
          <SearchDialog posts={searchPosts} locale="en" basePath="/en/posts" />
        </ThemeProvider>
      </body>
    </html>
  );
}
