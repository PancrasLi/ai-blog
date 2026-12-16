import Link from 'next/link';
import type { Metadata } from 'next';
import { Badge } from '@/components/ui/badge';
import { getAllTags } from '@/lib/posts';

export const metadata: Metadata = {
  title: '全部标签 - inig.ai',
  description: '按主题标签浏览 inig.ai 的全部学习文章',
  alternates: { canonical: '/tags' },
};

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div className="py-16 space-y-8 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-4xl font-bold tracking-tight text-foreground">全部标签</h1>
        <p className="text-sm text-muted-foreground">{tags.length} 个标签</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tags.map(({ tag, count }) => (
          <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`}>
            <Badge
              variant="secondary"
              className="text-sm py-1.5 px-3 bg-muted text-foreground hover:bg-foreground hover:text-background transition-colors"
            >
              {tag} <span className="ml-1 opacity-60">{count}</span>
            </Badge>
          </Link>
        ))}
      </div>
    </div>
  );
}
