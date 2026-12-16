import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import {
  getEnPostBySlug,
  getEnSlugs,
  getEnTopicsForPost,
  getRelatedEnPosts,
  topicNameEn,
} from '@/lib/en-posts';
import { getPostBySlug, getReadingStats } from '@/lib/posts';
import { extractHeadings } from '@/lib/toc';
import { createMdxComponents } from '@/components/mdx-components';
import { ReadingProgress } from '@/components/reading-progress';
import { TableOfContents } from '@/components/table-of-contents';
import { ShareActions } from '@/components/share-actions';
import { Reveal } from '@/components/reveal';
import { JsonLd } from '@/components/json-ld';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Home,
  Layers,
  Languages,
  RefreshCw,
  Tag,
} from 'lucide-react';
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

export const dynamicParams = false;

export async function generateStaticParams() {
  return getEnSlugs().map((slug) => ({ slug }));
}

function formatEnDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getEnPostBySlug(slug);

  if (!post) {
    return { title: 'Post not found' };
  }

  const { title, summary, date, updated, tags } = post.metadata;
  const enUrl = `/en/posts/${slug}`;
  const zhUrl = `/posts/${slug}`;

  return {
    title: `${title} - ${SITE_NAME}`,
    description: summary,
    keywords: tags,
    authors: [{ name: SITE_NAME, url: SITE_AUTHOR_URL }],
    alternates: {
      canonical: enUrl,
      languages: {
        en: enUrl,
        'zh-CN': zhUrl,
        'x-default': zhUrl,
      },
    },
    openGraph: {
      title,
      description: summary,
      url: enUrl,
      type: 'article',
      publishedTime: date,
      ...(updated ? { modifiedTime: updated } : {}),
      authors: [SITE_NAME],
      tags,
      siteName: SITE_NAME,
      locale: 'en_US',
      images: [{ ...DEFAULT_OG_IMAGE, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: summary,
      images: ['/og-image.png'],
    },
  };
}

export default async function EnPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getEnPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const mdxComponents = createMdxComponents();
  const headings = extractHeadings(post.content);
  const { words, minutes } = getReadingStats(post.content);
  const topics = getEnTopicsForPost(post);
  const relatedPosts = getRelatedEnPosts(post, 4);

  const { title, summary, date, updated, tags, tldr, faq, howto, original } = post.metadata;
  const showUpdated = Boolean(updated && updated > date);
  const tldrItems = Array.isArray(tldr) ? tldr : tldr ? [tldr] : [];
  const tldrText = tldrItems.join(' ');
  const enUrl = `${SITE_URL}/en/posts/${post.slug}`;
  const zhPost = getPostBySlug(post.slug);
  const hasZh = Boolean(zhPost);
  const zhPath = zhPost ? `/posts/${post.slug}` : original || `/posts/${post.slug}`;
  const zhUrl = `${SITE_URL}${zhPath}`;

  const blogPosting = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description: summary,
    datePublished: date,
    dateModified: updated || date,
    inLanguage: 'en',
    author: { '@type': 'Person', name: SITE_NAME, url: SITE_AUTHOR_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    mainEntityOfPage: { '@type': 'WebPage', '@id': enUrl },
    url: enUrl,
    image: [DEFAULT_OG_IMAGE_ABSOLUTE_URL],
    keywords: tags.join(','),
    ...(tags[0] ? { articleSection: tags[0] } : {}),
    wordCount: words,
    ...(tldrText ? { abstract: tldrText } : {}),
    isBasedOn: zhUrl,
    translationOfWork: {
      '@type': 'CreativeWork',
      '@id': zhUrl,
      url: zhUrl,
      inLanguage: 'zh-CN',
    },
  };

  const breadcrumbList = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/en` },
      { '@type': 'ListItem', position: 2, name: title, item: enUrl },
    ],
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

      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[420px] w-[820px] max-w-full -translate-x-1/2 rounded-full bg-brand/10 blur-[120px]"
      />

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-3xl mx-auto flex items-center gap-1.5 text-sm text-muted-foreground">
        <Link
          href="/en"
          className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 transition-colors hover:bg-muted hover:text-foreground"
        >
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
        <span className="text-muted-foreground/50">/</span>
        <span className="truncate px-1 text-foreground/80">{title}</span>
      </nav>

      <header className="max-w-3xl mx-auto space-y-5 animate-fade-up">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-foreground">
          {title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-brand" />
            <time dateTime={date}>{formatEnDate(date)}</time>
          </span>
          {showUpdated && updated && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
              <RefreshCw className="h-3.5 w-3.5 text-brand" />
              Last updated: <time dateTime={updated}>{formatEnDate(updated)}</time>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <FileText className="h-3.5 w-3.5 text-brand" />
            {words} words
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <Clock className="h-3.5 w-3.5 text-brand" />
            {minutes} min read
          </span>
          {tags.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
              <Tag className="h-3.5 w-3.5 text-brand" />
              {tags.length} tags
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

        <div className="flex flex-wrap items-center gap-2">
          {topics.map((topic) => (
            <Link
              key={topic.slug}
              href={`/en/topics/${topic.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-violet/30 bg-brand-violet/10 px-3 py-1 text-xs font-medium text-brand-violet transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-violet/50 hover:bg-brand-violet/15"
            >
              <Layers className="h-3 w-3" />
              {topicNameEn(topic)}
            </Link>
          ))}
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center rounded-full border border-brand/20 bg-brand/[0.07] px-3 py-1 text-xs font-medium text-brand"
            >
              #{tag}
            </span>
          ))}
          {hasZh && (
            <Link
              href={zhPath}
              hrefLang="zh-CN"
              className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs font-medium text-foreground transition-all duration-200 hover:border-brand/40 hover:text-brand"
            >
              <Languages className="h-3 w-3" />
              中文版
            </Link>
          )}
          <ShareActions title={title} locale="en" />
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </header>

      <div className="max-w-5xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-10">
        <article className="max-w-3xl mx-auto lg:mx-0 w-full min-w-0 space-y-6">
          <TableOfContents headings={headings} variant="mobile" locale="en" />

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
              TL;DR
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
        </article>

        <TableOfContents headings={headings} variant="desktop" locale="en" />
      </div>

      <div className="max-w-5xl mx-auto h-px bg-gradient-to-r from-transparent via-border to-transparent" />

      {/* Original Chinese version */}
      <div className="max-w-3xl mx-auto">
        <Link
          href={zhPath}
          hrefLang="zh-CN"
          className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card/60 p-5 text-sm transition-all duration-200 hover:border-brand/40 hover:shadow-card"
        >
          <span className="flex items-center gap-2 text-foreground">
            <Languages className="h-4 w-4 text-brand" />
            Read the original Chinese version
          </span>
          <ArrowRight className="h-4 w-4 text-brand" />
        </Link>
      </div>

      {/* Related English articles */}
      {relatedPosts.length > 0 && (
        <Reveal>
          <section
            aria-labelledby="related-en-heading"
            className="max-w-3xl mx-auto rounded-2xl border border-border/70 bg-card/50 p-6 backdrop-blur-sm"
          >
            <h2
              id="related-en-heading"
              className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground"
            >
              <Layers className="h-4 w-4 text-brand-violet" />
              Related articles
            </h2>
            <ul className="divide-y divide-border/60">
              {relatedPosts.map((related) => (
                <li key={related.slug}>
                  <Link href={`/en/posts/${related.slug}`} className="group flex flex-col gap-1 py-3">
                    <span className="text-sm font-medium text-foreground transition-colors group-hover:text-brand">
                      {related.metadata.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      <time dateTime={related.metadata.date}>{formatEnDate(related.metadata.date)}</time>
                      {related.metadata.summary ? ` · ${related.metadata.summary}` : ''}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </Reveal>
      )}

      <div className="flex justify-center max-w-3xl mx-auto py-4">
        <Link
          href="/en"
          className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-5 py-2.5 text-sm font-medium text-foreground transition-all duration-200 hover:border-brand/40 hover:shadow-glow-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all articles
        </Link>
      </div>
    </div>
  );
}
