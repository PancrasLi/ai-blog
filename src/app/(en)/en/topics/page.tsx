import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import { JsonLd } from '@/components/json-ld';
import {
  getEnPostsByTopic,
  getEnTopics,
  topicDescriptionEn,
  topicNameEn,
} from '@/lib/en-posts';
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

const title = `Topics - ${SITE_NAME}`;
const description =
  'Browse inig.ai English articles by topic: AI agents, MCP and tool design, context engineering and hands-on tutorials.';

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: '/en/topics',
    languages: {
      en: '/en/topics',
      'zh-CN': '/topics',
      'x-default': '/topics',
    },
  },
  openGraph: {
    title,
    description,
    url: '/en/topics',
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en_US',
    images: [{ ...DEFAULT_OG_IMAGE, alt: title }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: ['/og-image.png'],
  },
};

export default function EnTopicsPage() {
  const topics = getEnTopics().map((topic) => ({
    topic,
    posts: getEnPostsByTopic(topic.slug),
  }));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Topics',
      description,
      url: `${SITE_URL}/en/topics`,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/en` },
      hasPart: topics.map(({ topic }) => ({
        '@type': 'CollectionPage',
        name: topicNameEn(topic),
        description: topicDescriptionEn(topic),
        url: `${SITE_URL}/en/topics/${topic.slug}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
        { '@type': 'ListItem', position: 2, name: 'Topics', item: `${SITE_URL}/en/topics` },
      ],
    },
  ];

  return (
    <div className="relative mx-auto max-w-5xl space-y-10 py-14">
      <JsonLd data={jsonLd} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[640px] max-w-full -translate-x-1/2 rounded-full bg-brand-violet/15 blur-[110px]"
      />

      <Reveal>
        <Link
          href="/en"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to articles
        </Link>
      </Reveal>

      <Reveal delay={60}>
        <div className="space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
            <Layers className="h-3.5 w-3.5" />
            Topics
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Browse by <span className="text-gradient">topic</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            {topics.length} topic{topics.length === 1 ? '' : 's'} with English articles
          </p>
        </div>
      </Reveal>

      {topics.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {topics.map(({ topic, posts }, index) => (
            <Reveal key={topic.slug} delay={(index % 4) * 60} className="h-full">
              <Link
                href={`/en/topics/${topic.slug}`}
                className="group gradient-border relative flex h-full flex-col rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand-violet text-white">
                      <Layers className="h-4 w-4" />
                    </span>
                    {topicNameEn(topic)}
                  </h2>
                  <span className="shrink-0 rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground">
                    {posts.length} article{posts.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {topicDescriptionEn(topic)}
                </p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand transition-all duration-200 group-hover:gap-1.5">
                  View topic
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card/60 p-12 text-center text-muted-foreground">
          No English topics yet. Please check back soon.
        </div>
      )}
    </div>
  );
}
