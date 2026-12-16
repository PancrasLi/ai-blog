'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Hash, Search, X } from 'lucide-react';

type SortMode = 'popular' | 'name';

export function TagCloud({ tags }: { tags: { tag: string; count: number }[] }) {
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('popular');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matched = q ? tags.filter(({ tag }) => tag.toLowerCase().includes(q)) : [...tags];
    if (sort === 'name') {
      matched.sort((a, b) => a.tag.localeCompare(b.tag, 'zh-CN'));
    }
    return matched;
  }, [tags, query, sort]);

  const maxCount = tags[0]?.count || 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="筛选标签…"
            aria-label="筛选标签"
            className="h-11 w-full rounded-full border border-border/70 bg-card/60 pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground backdrop-blur-sm transition-all focus:border-brand/50 focus:outline-none focus:ring-2 focus:ring-brand/20 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清除筛选"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          className="inline-flex items-center gap-0.5 rounded-full border border-border/60 bg-muted/40 p-1"
          role="group"
          aria-label="标签排序"
        >
          {(
            [
              { key: 'popular', label: '按热度' },
              { key: 'name', label: '按名称' },
            ] as const
          ).map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setSort(item.key)}
              aria-pressed={sort === item.key}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                sort === item.key
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="ml-auto text-xs text-muted-foreground" aria-live="polite">
          {query.trim()
            ? `显示 ${filtered.length} / ${tags.length} 个标签`
            : `共 ${tags.length} 个标签`}
        </p>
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
                <Hash
                  className="h-3.5 w-3.5 opacity-50 transition-opacity group-hover:opacity-100"
                  aria-hidden="true"
                />
                {tag}
                <span className="ml-0.5 rounded-full bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                  {count}
                </span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            没有找到与「{query.trim()}」相关的标签
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
          >
            清除筛选
          </button>
        </div>
      )}
    </div>
  );
}
