import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Calendar, Tag } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export interface PostCardPost {
  slug: string;
  metadata: {
    title: string;
    date: string;
    summary: string;
    tags: string[];
  };
}

export function PostCard({ post }: { post: PostCardPost }) {
  return (
    <Link href={`/posts/${post.slug}`} className="group block h-full">
      <Card className="border-border hover:border-foreground/20 transition-all duration-200 cursor-pointer h-full hover:shadow-md">
        <CardContent className="p-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-base line-clamp-2 group-hover:text-foreground/80 transition-colors mb-2">
                {post.metadata.title}
              </h3>
              <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                {post.metadata.summary || '暂无摘要'}
              </p>
            </div>

            <Separator className="bg-border" />

            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <time dateTime={post.metadata.date}>
                  {formatDate(post.metadata.date)}
                </time>
              </div>

              {post.metadata.tags.length > 0 && (
                <div className="flex items-center gap-2">
                  <Tag className="h-3.5 w-3.5" />
                  <div className="flex gap-1 flex-wrap">
                    {post.metadata.tags.slice(0, 2).map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-xs py-1 px-2 bg-muted text-muted-foreground"
                      >
                        {tag}
                      </Badge>
                    ))}
                    {post.metadata.tags.length > 2 && (
                      <span className="text-xs text-muted-foreground">
                        +{post.metadata.tags.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
