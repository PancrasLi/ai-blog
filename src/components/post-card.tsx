'use client';

import Link from 'next/link';
import { ArrowRight, Calendar, Clock } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { MouseEvent } from 'react';

export interface PostCardPost {
  slug: string;
  metadata: {
    title: string;
    date: string;
    summary: string;
    tags: string[];
  };
}

export function PostCard({ post, minutes }: { post: PostCardPost; minutes?: number }) {
  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <Link
      href={`/posts/${post.slug}`}
      className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <article
        onMouseMove={handleMouseMove}
        className="spotlight gradient-border relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 p-6 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-transparent hover:shadow-card group-focus-visible:-translate-y-1 group-focus-visible:border-transparent group-focus-visible:shadow-card cursor-pointer"
      >
        {/* 顶部装饰条 */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        />

        <div className="relative flex-1 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {post.metadata.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-full border border-brand/15 bg-brand/[0.07] px-2.5 py-0.5 text-[11px] font-medium text-brand transition-colors group-hover:border-brand/30"
              >
                {tag}
              </span>
            ))}
            {post.metadata.tags.length > 3 && (
              <span className="inline-flex items-center px-1 text-[11px] text-muted-foreground">
                +{post.metadata.tags.length - 3}
              </span>
            )}
          </div>

          <h3 className="text-lg font-semibold leading-snug tracking-tight text-foreground line-clamp-2 transition-colors duration-200 group-hover:text-brand group-focus-visible:text-brand">
            {post.metadata.title}
          </h3>

          <p className="text-sm leading-relaxed text-muted-foreground line-clamp-3">
            {post.metadata.summary || '暂无摘要'}
          </p>
        </div>

        <div className="relative mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              <time dateTime={post.metadata.date}>{formatDate(post.metadata.date)}</time>
            </span>
            {typeof minutes === 'number' && (
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {minutes} 分钟
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-foreground/70 transition-all duration-200 group-hover:gap-1.5 group-hover:text-brand">
            阅读
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
        </div>
      </article>
    </Link>
  );
}
