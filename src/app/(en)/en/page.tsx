import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Languages } from 'lucide-react';
import { EnPostCard } from '@/components/en-post-card';
import { Reveal } from '@/components/reveal';
import { SearchTriggerButton } from '@/components/search-trigger';
import { JsonLd } from '@/components/json-ld';
import { getEnPosts, getEnTopics, topicNameEn } from '@/lib/en-posts';
import {
  DEFAULT_OG_IMAGE,
  EN_SITE_DESCRIPTION,
  EN_SITE_TITLE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

export const metadata: Metadata = {
  title: EN_SITE_TITLE,
  description: EN_SITE_DESCRIPTION,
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
    images: [{ ...DEFAULT_OG_IMAGE, alt: EN_SITE_TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: EN_SITE_TITLE,
    description: EN_SITE_DESCRIPTION,
    images: ['/og-image.png'],
  },
};

export default function EnHomePage() {
  const posts = getEnPosts();
  const topics = getEnTopics();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: EN_SITE_TITLE,
    description: EN_SITE_DESCRIPTION,
    url: `${SITE_URL}/en`,
    inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
    ...(posts.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            itemListElement: posts.map((post, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: `${SITE_URL}/en/posts/${post.slug}`,
              name: post.metadata.title,
            })),
          },
        }
      : {}),
  };

  return (
    <div className="relative space-y-10 py-12">
      <JsonLd data={jsonLd} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[680px] max-w-full -translate-x-1/2 rounded-full bg-brand/15 blur-[120px]"
      />

      <header className="space-y-5 animate-fade-up">
        <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
          English Edition
        </p>
        <h1 className="max-w-3xl text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-foreground">
          AI Agents, MCP &amp; <span className="text-gradient">Context Engineering</span>
        </h1>
        <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
          English translations of selected inig.ai articles. The full archive is published daily
          in Simplified Chinese.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <SearchTriggerButton label="Search articles" />
          <Link
            href="/"
            hrefLang="zh-CN"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border/70 bg-card/60 px-4 text-sm font-medium text-foreground transition-all duration-200 hover:border-brand/40 hover:text-brand"
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            Read in 简体中文
          </Link>
          {topics.length > 0 && (
            <Link
              href="/en/topics"
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-brand/30 bg-brand/[0.07] px-4 text-sm font-medium text-brand transition-all duration-200 hover:bg-brand/15"
            >
              Browse topics
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          )}
        </div>
        <dl className="grid max-w-md grid-cols-2 gap-3 pt-2">
          {[
            { label: 'English articles', value: posts.length },
            { label: 'Topics covered', value: topics.length },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border/70 bg-card/50 px-4 py-3 backdrop-blur-sm"
            >
              <dt className="text-xs text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-bold tracking-tight text-gradient">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </header>

      {topics.length > 0 && (
        <Reveal>
          <section aria-labelledby="en-topics-heading" className="space-y-3">
            <h2 id="en-topics-heading" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Topics
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {topics.map((topic) => (
                <Link
                  key={topic.slug}
                  href={`/en/topics/${topic.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-4 py-2 text-sm text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
                >
                  {topicNameEn(topic)}
                </Link>
              ))}
            </div>
          </section>
        </Reveal>
      )}

      <section aria-labelledby="en-articles-heading" className="space-y-5">
        <h2 id="en-articles-heading" className="text-2xl font-bold tracking-tight text-foreground">
          Articles
        </h2>
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 sm:gap-6">
            {posts.map((post, index) => (
              <Reveal key={post.slug} delay={(index % 4) * 60} className="h-full">
                <EnPostCard post={post} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-border/70 bg-card/60 p-12 text-center">
            <p className="text-muted-foreground">
              English translations are on their way. Browse the full Chinese archive in the
              meantime.
            </p>
            <Link
              href="/"
              hrefLang="zh-CN"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-violet"
            >
              Go to the Chinese site
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
