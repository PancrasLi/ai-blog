import type { Metadata, Viewport } from 'next';
import { ThemeProvider } from '@/components/theme-provider';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { ScrollToTop } from '@/components/scroll-to-top';
import { SearchDialog } from '@/components/search-dialog';
import { getAllTags, getPosts, getReadingStats } from '@/lib/posts';
import { JsonLd } from '@/components/json-ld';
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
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
  title: 'inig.ai - AI 智能体学习平台',
  description: SITE_DESCRIPTION,
  metadataBase: new URL('https://blog.inig.ai'),
  authors: [
    {
      name: 'inig.ai',
      url: 'https://blog.inig.ai',
    },
  ],
  openGraph: {
    title: 'inig.ai - AI 智能体学习平台',
    description: '知音楼 AI 智能体日常学习和工作输出平台',
    url: '/',
    type: 'website',
    siteName: SITE_NAME,
    locale: 'zh_CN',
    images: [
      {
        ...DEFAULT_OG_IMAGE,
        alt: 'inig.ai - AI 智能体学习平台',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'inig.ai',
    description: '知音楼 AI 智能体日常学习和工作输出平台',
    images: ['/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchPosts = getPosts().map((post) => ({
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
    alternateName: 'inig.ai - AI 智能体学习平台',
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    inLanguage: 'zh-CN',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.ico" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="inig.ai RSS"
          href="/rss.xml"
        />
      </head>
      <body className="min-h-screen bg-background font-sans antialiased flex flex-col">
        <JsonLd data={websiteJsonLd} />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground focus:shadow-card focus:ring-2 focus:ring-brand"
          >
            跳到主要内容
          </a>
          <Navbar />
          <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
            <div className="container mx-auto px-4">
              {children}
            </div>
          </main>
          <Footer />
          <ScrollToTop />
          <SearchDialog posts={searchPosts} />
        </ThemeProvider>
      </body>
    </html>
  );
}
