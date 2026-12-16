import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Layers } from 'lucide-react';
import { Reveal } from '@/components/reveal';
import { JsonLd } from '@/components/json-ld';
import { getTopics, getPostsByTopic } from '@/lib/topics';
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from '@/lib/site';

const title = `全部专题 - ${SITE_NAME}`;
const description =
  '按主题浏览 inig.ai 的深度内容：AI Agent、MCP 与工具设计、上下文工程、具身智能、AI 前沿趋势与教程实战。';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/topics' },
  openGraph: {
    title,
    description,
    url: '/topics',
    type: 'website',
    siteName: SITE_NAME,
    locale: 'zh_CN',
    images: [{ ...DEFAULT_OG_IMAGE, alt: title }],
  },
};

export default function TopicsPage() {
  const topics = getTopics().map((topic) => ({
    topic,
    posts: getPostsByTopic(topic.slug),
  }));

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: '全部专题',
      description,
      url: `${SITE_URL}/topics`,
      inLanguage: 'zh-CN',
      isPartOf: { '@type': 'WebSite', name: SITE_NAME, url: SITE_URL },
      hasPart: topics.map(({ topic }) => ({
        '@type': 'CollectionPage',
        name: topic.name,
        description: topic.description,
        url: `${SITE_URL}/topics/${topic.slug}`,
      })),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '首页', item: `${SITE_URL}/` },
        { '@type': 'ListItem', position: 2, name: '专题', item: `${SITE_URL}/topics` },
      ],
    },
  ];

  return (
    <div className="relative mx-auto max-w-5xl space-y-10 py-16">
      <JsonLd data={jsonLd} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[640px] max-w-full -translate-x-1/2 rounded-full bg-brand-violet/15 blur-[110px]"
      />

      <Reveal>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>
      </Reveal>

      <Reveal delay={60}>
        <div className="space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
            <Layers className="h-3.5 w-3.5" />
            Topics
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            全部<span className="text-gradient">专题</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            {topics.length} 个专题，按主题系统化阅读 inig.ai 的文章
          </p>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {topics.map(({ topic, posts }, index) => (
          <Reveal key={topic.slug} delay={(index % 4) * 60} className="h-full">
            <Link
              href={`/topics/${topic.slug}`}
              className="group gradient-border relative flex h-full flex-col rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand to-brand-violet text-white">
                    <Layers className="h-4 w-4" />
                  </span>
                  {topic.name}
                </h2>
                <span className="shrink-0 rounded-full border border-border/70 bg-background/60 px-2.5 py-0.5 text-xs text-muted-foreground">
                  {posts.length} 篇
                </span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">
                {topic.description}
              </p>
              {posts.length > 0 && (
                <ul className="mt-4 space-y-1.5 border-t border-border/60 pt-4 text-xs text-muted-foreground">
                  {posts.slice(0, 2).map((post) => (
                    <li key={post.slug} className="line-clamp-1">
                      · {post.metadata.title}
                    </li>
                  ))}
                </ul>
              )}
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-brand transition-all duration-200 group-hover:gap-1.5">
                查看专题
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  );
}
