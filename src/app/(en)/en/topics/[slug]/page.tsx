import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Home, Layers } from 'lucide-react';
import { EnPostCard } from '@/components/en-post-card';
import { Reveal } from '@/components/reveal';
import { JsonLd } from '@/components/json-ld';
import {
  getEnPostsByTopic,
  getEnTopics,
  topicDescriptionEn,
  topicIntroEn,
  topicNameEn,
} from '@/lib/en-posts';
import { getTopic } from '@/lib/topics';
import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getEnTopics().map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(slug);
  const posts = getEnPostsByTopic(slug);
  if (!topic || posts.length === 0) return { title: 'Topic not found' };

  const name = topicNameEn(topic);
  const description = topicDescriptionEn(topic);
  const title = `${name} - Topics - ${SITE_NAME}`;
  const enUrl = `/en/topics/${slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: enUrl,
      languages: {
        en: enUrl,
        'zh-CN': `/topics/${slug}`,
        'x-default': `/topics/${slug}`,
      },
    },
    openGraph: {
      title,
      description,
      url: enUrl,
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      images: [{ ...DEFAULT_OG_IMAGE, alt: name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}

export default async function EnTopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const posts = getEnPostsByTopic(slug);
  if (posts.length === 0) notFound();

  const name = topicNameEn(topic);
  const description = topicDescriptionEn(topic);
  const otherTopics = getEnTopics().filter((item) => item.slug !== slug);
  const enUrl = `${SITE_URL}/en/topics/${slug}`;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name,
      description,
      url: enUrl,
      inLanguage: 'en',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/en` },
      ...(posts[0]?.metadata.date ? { dateModified: posts[0].metadata.date } : {}),
      mainEntity: {
        '@type': 'ItemList',
        itemListElement: posts.map((post, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${SITE_URL}/en/posts/${post.slug}`,
          name: post.metadata.title,
        })),
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
        { '@type': 'ListItem', position: 2, name, item: enUrl },
      ],
    },
  ];

  return (
    <div className="relative mx-auto max-w-6xl space-y-10 py-14">
      <JsonLd data={jsonLd} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-0 -z-10 h-72 w-[560px] max-w-full -translate-x-1/2 rounded-full bg-brand/15 blur-[110px]"
      />

      <Reveal>
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link
            href="/en"
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
          <span className="text-muted-foreground/50">/</span>
          <Link
            href="/en/topics"
            className="rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
          >
            Topics
          </Link>
          <span className="text-muted-foreground/50">/</span>
          <span className="truncate px-1 text-foreground/80">{name}</span>
        </nav>
      </Reveal>

      <Reveal delay={60}>
        <div className="space-y-4">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
            <Layers className="h-3.5 w-3.5" />
            Topic
          </p>
          <h1 className="flex items-center gap-3 text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-violet text-white shadow-glow-sm">
              <Layers className="h-5 w-5" />
            </span>
            <span className="text-gradient">{name}</span>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            {topicIntroEn(topic)}
          </p>
          <p className="text-sm text-muted-foreground">
            {posts.length} article{posts.length === 1 ? '' : 's'} in English ·{' '}
            <Link href={`/topics/${slug}`} hrefLang="zh-CN" className="text-brand hover:text-brand-violet">
              查看中文专题
            </Link>
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 sm:gap-6">
        {posts.map((post, index) => (
          <Reveal key={post.slug} delay={(index % 4) * 60} className="h-full">
            <EnPostCard post={post} />
          </Reveal>
        ))}
      </div>

      <Reveal>
        <section aria-labelledby="other-en-topics" className="space-y-4 border-t border-border/60 pt-8">
          <h2 id="other-en-topics" className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <ArrowLeft className="h-4 w-4 text-brand" />
            Explore other topics
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {otherTopics.map((item) => (
              <Link
                key={item.slug}
                href={`/en/topics/${item.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-4 py-2 text-sm text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
              >
                {topicNameEn(item)}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
            <Link
              href="/en/topics"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/[0.07] px-4 py-2 text-sm text-brand transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand/15"
            >
              All topics
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
