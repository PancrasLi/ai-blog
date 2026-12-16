'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Hash, Search } from 'lucide-react';

export function TagCloud({ tags }: { tags: { tag: string; count: number }[] }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter(({ tag }) => tag.toLowerCase().includes(q));
  }, [tags, query]);

  const maxCount = tags[0]?.count || 1;

  return (
    <div className="space-y-6">
      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="筛选标签…"
          aria-label="筛选标签"
          className="h-11 w-full rounded-full border border-border/70 bg-card/60 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground backdrop-blur-sm transition-all focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>

      {filtered.length > 0 ? (
        <div className="flex flex-wrap gap-2.5">
          {filtered.map(({ tag, count }, index) => {
            const weight = count / maxCount;
            return (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                style={{ animationDelay: `${Math.min(index, 24) * 20}ms` }}
                className={`group inline-flex animate-fade-up items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/50 hover:shadow-glow-sm ${
                  weight > 0.55
                    ? 'border-brand/30 bg-brand/10 font-medium text-brand'
                    : 'border-border/70 bg-card/60 text-foreground hover:text-brand'
                }`}
              >
                <Hash className="h-3.5 w-3.5 opacity-50 transition-opacity group-hover:opacity-100" />
                {tag}
                <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <p className="py-10 text-sm text-muted-foreground">
          没有找到与「{query.trim()}」相关的标签
        </p>
      )}
    </div>
  );
}
