import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { PostCard } from '@/components/post-card';
import { Card, CardContent } from '@/components/ui/card';
import { getAllTags, getPostsByTag } from '@/lib/posts';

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
    <div className="py-16 space-y-10 max-w-6xl mx-auto">
      <div className="space-y-4">
        <Link
          href="/tags"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          全部标签
        </Link>
        <h1 className="text-4xl font-bold tracking-tight text-foreground">
          #{decoded}
        </h1>
        <p className="text-sm text-muted-foreground">{posts.length} 篇文章</p>
      </div>

      {posts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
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
