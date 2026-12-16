import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import {
  getAdjacentPosts,
  getPostBySlug,
  getReadingStats,
  getSlugs,
} from '@/lib/posts';
import { getRelatedPostsByTopic, getTopicsForPost } from '@/lib/topics';
import { hasEnTranslation } from '@/lib/en-posts';
import { extractHeadings } from '@/lib/toc';
import { createMdxComponents } from '@/components/mdx-components';
import { TableOfContents } from '@/components/table-of-contents';
import { ReadingProgress } from '@/components/reading-progress';
import { ShareActions } from '@/components/share-actions';
import { Reveal } from '@/components/reveal';
import { TencentCloudAd } from '@/components/tencent-cloud-ad';
import { JsonLd } from '@/components/json-ld';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Globe,
  Home,
  Layers,
  RefreshCw,
  Tag,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import {
  DEFAULT_OG_IMAGE,
  DEFAULT_OG_IMAGE_ABSOLUTE_URL,
  SITE_AUTHOR_URL,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const slugs = getSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post not found',
    };
  }

  const url = `/posts/${slug}`;
  const { title, summary, date, updated, tags } = post.metadata;
  const ogImage = { ...DEFAULT_OG_IMAGE, alt: title };
  const translated = hasEnTranslation(slug);

  return {
    title: `${title} - ${SITE_NAME}`,
    description: summary,
    keywords: tags,
    authors: [{ name: SITE_NAME, url: SITE_AUTHOR_URL }],
    alternates: {
      canonical: url,
      ...(translated
        ? {
            languages: {
              'zh-CN': url,
              en: `/en/posts/${slug}`,
              'x-default': url,
            },
          }
        : {}),
    },
    openGraph: {
      title,
      description: summary,
      url,
      type: 'article',
      publishedTime: date,
      ...(updated ? { modifiedTime: updated } : {}),
      authors: [SITE_NAME],
      tags,
      siteName: SITE_NAME,
      locale: 'zh_CN',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: summary,
      images: ['/og-image.png'],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const headings = extractHeadings(post.content);
  const mdxComponents = createMdxComponents();
  const { words, minutes } = getReadingStats(post.content);
  const { prev, next } = getAdjacentPosts(slug);
  const topics = getTopicsForPost(post);
  const relatedPosts = getRelatedPostsByTopic(post, 4);
  const hasEnglish = hasEnTranslation(post.slug);

  const { title, summary, date, updated, tags, tldr, faq, howto } = post.metadata;
  const showUpdated = Boolean(updated && updated > date);
  const tldrItems = Array.isArray(tldr) ? tldr : tldr ? [tldr] : [];
  const tldrText = tldrItems.join(' ');
  const postUrl = `${SITE_URL}/posts/${post.slug}`;
  const primaryTopic = topics[0];

  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: summary,
    datePublished: date,
    dateModified: updated || date,
    author: { '@type': 'Person', name: SITE_NAME, url: SITE_AUTHOR_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: { '@type': 'WebPage', '@id': postUrl },
    url: postUrl,
    inLanguage: 'zh-CN',
    image: [DEFAULT_OG_IMAGE_ABSOLUTE_URL],
    keywords: tags.join(','),
    ...(tags[0] ? { articleSection: tags[0] } : {}),
    wordCount: words,
    ...(tldrText ? { abstract: tldrText } : {}),
  };

  const breadcrumbItems: { name: string; item: string }[] = [
    { name: '首页', item: `${SITE_URL}/` },
    ...(primaryTopic
      ? [{ name: primaryTopic.name, item: `${SITE_URL}/topics/${primaryTopic.slug}` }]
      : []),
    { name: title, item: postUrl },
  ];
  const breadcrumbList = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: breadcrumbItems.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: crumb.item,
    })),
  };

  const jsonLd: Record<string, unknown>[] = [blogPosting, breadcrumbList];

  if (faq && faq.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  if (howto && howto.length > 0) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: title,
      step: howto.map((step) => ({
        '@type': 'HowToStep',
        name: step.name,
        text: step.text,
      })),
    });
  }

  return (
    <div className="relative space-y-8 py-8 pb-16">
      <JsonLd data={jsonLd} />
      <ReadingProgress />

      {/* 背景光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] max-w-full -translate-x-1/2 rounded-full bg-brand/10 blur-[120px] dark:bg-brand/10"
      />

      {/* 面包屑 */}
      <nav aria-label="面包屑" className="max-w-3xl mx-auto flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground">
          <Home className="h-3.5 w-3.5" />
          首页
        </Link>
        <span className="text-muted-foreground/50">/</span>
        {primaryTopic ? (
          <>
            <Link
              href={`/topics/${primaryTopic.slug}`}
              className="truncate rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
            >
              {primaryTopic.name}
            </Link>
            <span className="text-muted-foreground/50">/</span>
          </>
        ) : null}
        <span className="truncate px-1 text-foreground/80">文章</span>
      </nav>

      {/* 文章头部 */}
      <header className="max-w-3xl mx-auto space-y-5 animate-fade-up">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-foreground">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-brand" />
            <time dateTime={date}>{formatDate(date)}</time>
          </span>
          {showUpdated && updated && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-brand" />
              最后更新：<time dateTime={updated}>{updated}</time>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <FileText className="h-3.5 w-3.5 text-brand" />
            约 {words} 字
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <Clock className="h-3.5 w-3.5 text-brand" />
            约 {minutes} 分钟读完
          </span>
          {tags.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
              <Tag className="h-3.5 w-3.5 text-brand" />
              {tags.length} 标签
            </span>
          )}
        </div>

        {summary && (
          <p className="relative rounded-2xl border border-border/70 bg-card/50 p-5 text-base sm:text-lg leading-relaxed text-muted-foreground backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1 rounded-l-2xl bg-gradient-to-b from-brand via-brand-violet to-brand-cyan"
            />
            {summary}
          </p>
        )}

        {/* 专题徽章 + 标签 + 分享 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-brand-violet/30 bg-brand-violet/10 px-3 py-1 text-xs font-medium text-brand-violet transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-violet/50 hover:bg-brand-violet/15"
              >
                <Layers className="h-3 w-3" />
                {topic.name}
              </Link>
            ))}
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="inline-flex items-center rounded-full border border-brand/20 bg-brand/[0.07] px-3 py-1 text-xs font-medium text-brand transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand/15"
              >
                #{tag}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-2">
            {hasEnglish && (
              <Link
                href={`/en/posts/${post.slug}`}
                hrefLang="en"
                className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground transition-all duration-200 hover:border-brand/40 hover:text-brand"
              >
                <Globe className="h-3.5 w-3.5" />
                English
              </Link>
            )}
            <ShareActions title={title} />
          </div>
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </header>

      {/* 正文 + 目录 */}
      <div className="max-w-5xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-10">
        <article className="max-w-3xl mx-auto lg:mx-0 w-full min-w-0 space-y-6">
          <TableOfContents headings={headings} variant="mobile" />

          {/* TL;DR 直接回答块 */}
          {tldrItems.length > 0 && (
            <section
              aria-labelledby="tldr-heading"
              className="relative overflow-hidden rounded-2xl border border-brand/30 bg-brand/[0.06] p-5 sm:p-6"
            >
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-brand via-brand-violet to-brand-cyan"
              />
              <h2
                id="tldr-heading"
                className="mb-3 flex items-center gap-2 text-base font-semibold tracking-tight text-foreground"
              >
                <span className="inline-flex items-center rounded-full bg-brand/15 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-brand">
                  TL;DR
                </span>
                TL;DR（直接回答）
              </h2>
              {tldrItems.length === 1 ? (
                <p className="text-sm sm:text-base leading-relaxed text-foreground/90">
                  {tldrItems[0]}
                </p>
              ) : (
                <ul className="space-y-2 text-sm sm:text-base leading-relaxed text-foreground/90">
                  {tldrItems.map((item, index) => (
                    <li key={index} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <div className="mdx-content max-w-none break-words overflow-hidden">
            <MDXRemote
              source={post.content}
              components={mdxComponents}
              options={{
                mdxOptions: {
                  remarkPlugins: [remarkGfm],
                },
              }}
            />
          </div>

          {/* 推广位 - 腾讯云国际站大促（文章中部） */}
          <div className="my-8">
            <TencentCloudAd variant="inline" />
          </div>
        </article>

        <TableOfContents headings={headings} variant="desktop" />
      </div>

      <div className="max-w-5xl mx-auto h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* 推广位 - 腾讯云国际站大促（文章底部） */}
      <div className="max-w-3xl mx-auto my-8">
        <TencentCloudAd variant="banner" />
      </div>

      {/* 上一篇 / 下一篇 */}
      {(prev || next) && (
        <Reveal>
          <nav
            aria-label="相邻文章"
            className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            {prev ? (
              <Link
                href={`/posts/${prev.slug}`}
                className="group gradient-border relative flex flex-col rounded-2xl border border-border/70 bg-card/60 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card"
              >
                <span className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
                  上一篇
                </span>
                <span className="text-sm font-medium text-foreground line-clamp-2 transition-colors group-hover:text-brand">
                  {prev.metadata.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
            {next ? (
              <Link
                href={`/posts/${next.slug}`}
                className="group gradient-border relative flex flex-col rounded-2xl border border-border/70 bg-card/60 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card sm:text-right"
              >
                <span className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground sm:justify-end">
                  下一篇
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="text-sm font-medium text-foreground line-clamp-2 transition-colors group-hover:text-brand">
                  {next.metadata.title}
                </span>
              </Link>
            ) : (
              <div />
            )}
          </nav>
        </Reveal>
      )}

      {/* 同专题文章 */}
      {topics.length > 0 && relatedPosts.length > 0 && (
        <Reveal>
          <section
            aria-labelledby="related-topic-heading"
            className="max-w-3xl mx-auto rounded-2xl border border-border/70 bg-card/50 p-6 backdrop-blur-sm"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2
                id="related-topic-heading"
                className="flex items-center gap-2 text-base font-semibold text-foreground"
              >
                <Layers className="h-4 w-4 text-brand-violet" />
                同专题文章
              </h2>
              <Link
                href={`/topics/${topics[0].slug}`}
                className="inline-flex items-center gap-1 text-sm text-brand transition-colors hover:text-brand-violet"
              >
                {topics[0].name}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ul className="divide-y divide-border/60">
              {relatedPosts.map((related) => (
                <li key={related.slug}>
                  <a
                    href={`/posts/${related.slug}`}
                    className="group flex flex-col gap-1 py-3 transition-colors"
                  >
                    <span className="text-sm font-medium text-foreground transition-colors group-hover:text-brand">
                      {related.metadata.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      <time dateTime={related.metadata.date}>{formatDate(related.metadata.date)}</time>
                      {related.metadata.summary ? ` · ${related.metadata.summary}` : ''}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      )}

      {/* 底部导航 */}
      <div className="flex justify-center max-w-3xl mx-auto py-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-5 py-2.5 text-sm font-medium text-foreground transition-all duration-200 hover:border-brand/40 hover:shadow-glow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          返回所有文章
        </Link>
      </div>
    </div>
  );
}
