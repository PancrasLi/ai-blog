import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Home, Layers } from 'lucide-react';
import { PostCard } from '@/components/post-card';
import { Reveal } from '@/components/reveal';
import { JsonLd } from '@/components/json-ld';
import { getReadingStats } from '@/lib/posts';
import { getPostsByTopic, getTopic, getTopics } from '@/lib/topics';
import { getEnPostsByTopic } from '@/lib/en-posts';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ABSOLUTE_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getTopics().map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return { title: '专题不存在' };

  const title = `${topic.name} - 专题 - ${SITE_NAME}`;
  const description = topic.description;
  const url = `/topics/${topic.slug}`;
  const hasEn = getEnPostsByTopic(topic.slug).length > 0;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(hasEn
        ? {
            languages: {
              'zh-CN': url,
              en: `/en/topics/${topic.slug}`,
              'x-default': url,
            },
          }
        : {}),
    },
    openGraph: {
      title,
      description,
      url,
      type: 'website',
      siteName: SITE_NAME,
      locale: 'zh_CN',
      images: [{ ...DEFAULT_OG_IMAGE, alt: topic.name }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const posts = getPostsByTopic(slug);
  const otherTopics = getTopics().filter((item) => item.slug !== topic.slug);
  const topicUrl = `${SITE_URL}/topics/${topic.slug}`;
  const description = topic.description;
  const firstDate = posts[0]?.metadata.date;

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: topic.name,
      description,
      url: topicUrl,
      inLanguage: 'zh-CN',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      ...(posts.length > 0
        ? {
            mainEntity: {
              '@type': 'ItemList',
              itemListElement: posts.slice(0, 20).map((post, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                url: `${SITE_URL}/posts/${post.slug}`,
                name: post.metadata.title,
              })),
            },
          }
        : {}),
      ...(firstDate ? { dateModified: firstDate } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: topic.name, item: topicUrl },
      ],
    },
  ];

  return (
    <div className="relative mx-auto max-w-6xl space-y-10 py-16">
      <JsonLd data={jsonLd} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-0 -z-10 h-72 w-[560px] max-w-full -translate-x-1/2 rounded-full bg-brand/15 blur-[110px]"
      />

      <Reveal>
        <nav aria-label="面包屑" className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
          >
            <Home className="h-4 w-4" />
            首页
          </Link>
          <span className="text-muted-foreground/50">/</span>
          <Link
            href="/topics"
            className="rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
          >
            专题
          </Link>
          <span className="text-muted-foreground/50">/</span>
          <span className="truncate px-1 text-foreground/80">{topic.name}</span>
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
            <span className="text-gradient">{topic.name}</span>
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
            {topic.intro || description}
          </p>
          <p className="text-sm text-muted-foreground">共 {posts.length} 篇相关文章</p>
        </div>
      </Reveal>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 sm:gap-6">
          {posts.map((post, index) => (
            <Reveal key={post.slug} delay={(index % 4) * 60} className="h-full">
              <PostCard post={post} minutes={getReadingStats(post.content).minutes} />
            </Reveal>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border/70 bg-card/60 p-12 text-center text-muted-foreground">
          该专题暂无文章
        </div>
      )}

      <Reveal>
        <section aria-labelledby="other-topics" className="space-y-4 border-t border-border/60 pt-8">
          <h2 id="other-topics" className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <ArrowLeft className="h-4 w-4 text-brand" />
            继续探索其他专题
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {otherTopics.map((item) => (
              <Link
                key={item.slug}
                href={`/topics/${item.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-4 py-2 text-sm text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:text-brand"
              >
                {item.name}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ))}
            <Link
              href="/topics"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand/30 bg-brand/[0.07] px-4 py-2 text-sm text-brand transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand/15"
            >
              全部专题
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
