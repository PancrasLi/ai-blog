import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Hash } from 'lucide-react';
import { PostCard } from '@/components/post-card';
import { Reveal } from '@/components/reveal';
import { Card, CardContent } from '@/components/ui/card';
import { getAllTags, getPostsByTag, getReadingStats } from '@/lib/posts';

interface Props {
  params: Promise<{ tag: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTags().map(({ tag }) => ({ tag }));
}

function decodeTag(tag: string): string {
  try {
    return decodeURIComponent(tag);
  } catch {
    return tag;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { tag } = await params;
  const decoded = decodeTag(tag);
  return {
    title: `标签：${decoded} - inig.ai`,
    description: `与「${decoded}」相关的 inig.ai 学习文章`,
    alternates: {
      canonical: `/tags/${encodeURIComponent(decoded)}`,
    },
  };
}

export default async function TagPage({ params }: Props) {
  const { tag } = await params;
  const decoded = decodeTag(tag);
  const posts = getPostsByTag(decoded);
  if (posts.length === 0) notFound();

  return (
    <div className="relative mx-auto max-w-6xl space-y-10 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 top-0 -z-10 h-72 w-[560px] max-w-full -translate-x-1/2 rounded-full bg-brand/15 blur-[110px]"
      />

      <Reveal>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/tags"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              全部标签
            </Link>
            <Link
              href="/topics"
              className="inline-flex items-center gap-1.5 text-sm text-brand transition-colors hover:text-brand-violet"
            >
              按专题浏览
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <h1 className="flex items-center gap-2 text-4xl font-bold tracking-tight text-foreground">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand to-brand-violet text-white shadow-glow-sm">
              <Hash className="h-5 w-5" />
            </span>
            <span className="text-gradient">{decoded}</span>
          </h1>
          <p className="text-sm text-muted-foreground">{posts.length} 篇相关文章</p>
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
        <Card className="border-border">
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">暂无文章</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
