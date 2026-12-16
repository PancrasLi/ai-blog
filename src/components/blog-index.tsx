import Link from 'next/link';
import { BookOpen, Hash, Sparkles } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PostCard } from '@/components/post-card';
import { Pagination } from '@/components/pagination';
import { Reveal } from '@/components/reveal';
import { TencentCloudAd } from '@/components/tencent-cloud-ad';
import { getPaginatedPosts, getReadingStats } from '@/lib/posts';

export function BlogIndex({
  currentPage,
  heading = '学习记录',
}: {
  currentPage: number;
  heading?: string;
}) {
  const { posts, totalPosts, totalPages } = getPaginatedPosts(currentPage);

  return (
    <section id="articles" className="scroll-mt-20 py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
      <div className="space-y-10">
        <Reveal>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
                <Sparkles className="h-3.5 w-3.5" />
                Articles
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground flex items-center gap-3">
                <BookOpen className="h-6 w-6 text-brand" />
                {heading}
              </h2>
              <p className="text-sm text-muted-foreground">
                共 {totalPosts} 篇记录 · 第 {currentPage} / {totalPages} 页
              </p>
            </div>
            <Link
              href="/tags"
              className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-4 py-2 text-sm text-muted-foreground transition-all duration-200 hover:border-brand/40 hover:text-foreground hover:shadow-glow-sm"
            >
              <Hash className="h-4 w-4 text-brand" />
              浏览全部标签
            </Link>
          </div>
        </Reveal>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {posts.map((post, index) => (
              <Reveal key={post.slug} delay={(index % 4) * 60} className="h-full">
                <PostCard
                  post={post}
                  minutes={getReadingStats(post.content).minutes}
                />
              </Reveal>
            ))}
          </div>
        ) : (
          <Card className="border-border">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">暂无记录</p>
            </CardContent>
          </Card>
        )}

        {/* 推广位 - 腾讯云国际站大促 */}
        <Reveal className="my-12">
          <div className="full-bleed">
            <TencentCloudAd variant="banner" fullWidth />
          </div>
        </Reveal>

        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </div>
    </section>
  );
}
