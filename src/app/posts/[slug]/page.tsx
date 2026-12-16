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
import { extractHeadings } from '@/lib/toc';
import { createMdxComponents } from '@/components/mdx-components';
import { TableOfContents } from '@/components/table-of-contents';
import { ReadingProgress } from '@/components/reading-progress';
import { ShareActions } from '@/components/share-actions';
import { Reveal } from '@/components/reveal';
import { TencentCloudAd } from '@/components/tencent-cloud-ad';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Clock,
  FileText,
  Home,
  Tag,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';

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

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return {
      title: 'Post not found',
    };
  }

  const url = `/posts/${slug}`;
  return {
    title: `${post.metadata.title} - inig.ai`,
    description: post.metadata.summary,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: post.metadata.title,
      description: post.metadata.summary,
      url,
      type: 'article',
      publishedTime: post.metadata.date,
      authors: ['inig.ai'],
      tags: post.metadata.tags,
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

  return (
    <div className="relative space-y-8 py-8 pb-16">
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
        <span className="truncate px-1 text-foreground/80">文章</span>
      </nav>

      {/* 文章头部 */}
      <header className="max-w-3xl mx-auto space-y-5 animate-fade-up">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight tracking-tight text-foreground">
          {post.metadata.title}
        </h1>

        <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <Calendar className="h-3.5 w-3.5 text-brand" />
            <time dateTime={post.metadata.date}>{formatDate(post.metadata.date)}</time>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <FileText className="h-3.5 w-3.5 text-brand" />
            约 {words} 字
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
            <Clock className="h-3.5 w-3.5 text-brand" />
            约 {minutes} 分钟读完
          </span>
          {post.metadata.tags.length > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5">
              <Tag className="h-3.5 w-3.5 text-brand" />
              {post.metadata.tags.length} 标签
            </span>
          )}
        </div>

        {post.metadata.summary && (
          <p className="relative rounded-2xl border border-border/70 bg-card/50 p-5 text-base sm:text-lg leading-relaxed text-muted-foreground backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1 rounded-l-2xl bg-gradient-to-b from-brand via-brand-violet to-brand-cyan"
            />
            {post.metadata.summary}
          </p>
        )}

        {/* 标签 + 分享 */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {post.metadata.tags.map((tag) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="inline-flex items-center rounded-full border border-brand/20 bg-brand/[0.07] px-3 py-1 text-xs font-medium text-brand transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:bg-brand/15"
              >
                #{tag}
              </Link>
            ))}
          </div>
          <ShareActions title={post.metadata.title} />
        </div>

        <div className="h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </header>

      {/* 正文 + 目录 */}
      <div className="max-w-5xl mx-auto lg:grid lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-10">
        <article className="max-w-3xl mx-auto lg:mx-0 w-full min-w-0 space-y-6">
          <TableOfContents headings={headings} variant="mobile" />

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
