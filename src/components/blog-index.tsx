import { BookOpen } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PostCard } from '@/components/post-card';
import { Pagination } from '@/components/pagination';
import { AdsenseDisplay } from '@/components/adsense-display';
import { getPaginatedPosts } from '@/lib/posts';

export function BlogIndex({
  currentPage,
  heading = '学习记录',
}: {
  currentPage: number;
  heading?: string;
}) {
  const { posts, totalPosts, totalPages } = getPaginatedPosts(currentPage);

  return (
    <section id="articles" className="py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full">
      <div className="space-y-10">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold tracking-tight text-foreground flex items-center gap-3">
            <BookOpen className="h-6 w-6 text-foreground" />
            {heading}
          </h2>
          <p className="text-sm text-muted-foreground">
            {totalPosts} 篇记录 • 第 {currentPage} / {totalPages} 页
          </p>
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
              <p className="text-muted-foreground">暂无记录</p>
            </CardContent>
          </Card>
        )}

        {/* Google AdSense Display Ad - 文章列表下方 */}
        <div className="my-12">
          <AdsenseDisplay slot="7392048156" format="auto" />
        </div>

        <Pagination currentPage={currentPage} totalPages={totalPages} />
      </div>
    </section>
  );
}
