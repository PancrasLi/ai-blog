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
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, ArrowRight, Calendar, Clock, FileText, Tag } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { AdsenseDisplay } from '@/components/adsense-display';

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
    <div className="space-y-8 py-8">
      {/* Back Button */}
      <Button variant="ghost" asChild className="mb-4">
        <Link href="/">
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回首页
        </Link>
      </Button>

      {/* Article Header */}
      <div className="space-y-4 max-w-3xl mx-auto">
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
          {post.metadata.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <time dateTime={post.metadata.date}>
              {formatDate(post.metadata.date)}
            </time>
          </div>

          <div className="flex items-center gap-1.5">
            <FileText className="h-4 w-4" />
            <span>约 {words} 字</span>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            <span>约 {minutes} 分钟读完</span>
          </div>

          {post.metadata.tags.length > 0 && (
            <div className="flex items-center gap-1.5">
              <Tag className="h-4 w-4" />
              <span>{post.metadata.tags.length} 标签</span>
            </div>
          )}
        </div>

        {post.metadata.summary && (
          <p className="text-lg text-muted-foreground leading-relaxed">
            {post.metadata.summary}
          </p>
        )}

        {/* Tags - 可点击筛选 */}
        {post.metadata.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.metadata.tags.map((tag) => (
              <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
                <Badge
                  variant="secondary"
                  className="hover:bg-foreground hover:text-background transition-colors cursor-pointer"
                >
                  {tag}
                </Badge>
              </Link>
            ))}
          </div>
        )}

        <Separator />
      </div>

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

          {/* Google AdSense Display Ad - 中部 */}
          <div className="my-8">
            <AdsenseDisplay slot="8574209632" format="auto" />
          </div>
        </article>

        <TableOfContents headings={headings} variant="desktop" />
      </div>

      <Separator />

      {/* Google AdSense Display Ad - 底部 */}
      <div className="max-w-3xl mx-auto my-8">
        <AdsenseDisplay slot="9284567891" format="horizontal" />
      </div>

      {/* 上一篇 / 下一篇 */}
      {(prev || next) && (
        <nav
          aria-label="相邻文章"
          className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          {prev ? (
            <Link
              href={`/posts/${prev.slug}`}
              className="group rounded-lg border border-border p-4 hover:border-foreground/30 hover:bg-muted/40 transition-colors"
            >
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1">
                <ArrowLeft className="h-3.5 w-3.5" />
                上一篇
              </span>
              <span className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-foreground/80">
                {prev.metadata.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link
              href={`/posts/${next.slug}`}
              className="group rounded-lg border border-border p-4 hover:border-foreground/30 hover:bg-muted/40 transition-colors sm:text-right"
            >
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground mb-1 sm:justify-end">
                下一篇
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-foreground/80">
                {next.metadata.title}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </nav>
      )}

      {/* Footer Navigation */}
      <div className="flex justify-start max-w-3xl mx-auto py-4">
        <Button variant="outline" asChild>
          <Link href="/">← 返回所有文章</Link>
        </Button>
      </div>
    </div>
  );
}
