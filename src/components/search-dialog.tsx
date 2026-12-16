'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, FileText, CornerDownLeft, X } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export interface SearchPost {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  date: string;
  minutes: number;
}

export const OPEN_SEARCH_EVENT = 'inig:open-search';

export function openSearchDialog() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
  }
}

export function SearchDialog({ posts }: { posts: SearchPost[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // 打开 / 关闭快捷键
  useEffect(() => {
    const onOpenEvent = () => setOpen(true);
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
        return;
      }
      if (e.key === 'Escape') setOpen(false);
      // 按 "/" 快速打开（输入框中不触发）
      if (e.key === '/' && !open) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !target?.isContentEditable) {
          e.preventDefault();
          setOpen(true);
        }
      }
    };
    window.addEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpenEvent);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  // 打开时锁定滚动并聚焦输入框
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
    };
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts.slice(0, 6);
    const terms = q.split(/\s+/).filter(Boolean);
    return posts
      .filter((post) => {
        const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 8);
  }, [posts, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // 保持当前选中项可见
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const go = (slug: string) => {
    setOpen(false);
    router.push(`/posts/${slug}`);
  };

  const onInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = results[activeIndex];
      if (item) go(item.slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh] sm:pt-[16vh]"
      role="dialog"
      aria-modal="true"
      aria-label="搜索文章"
    >
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-background/60 backdrop-blur-sm animate-in"
        onClick={() => setOpen(false)}
      />

      <div className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card/95 shadow-2xl shadow-black/20 backdrop-blur-xl animate-scale-in">
        {/* 搜索输入框 */}
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="搜索文章标题、摘要或标签…"
            className="h-14 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            aria-label="搜索文章"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="关闭搜索"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 结果列表 */}
        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
          <p className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {query.trim() ? `找到 ${results.length} 篇相关文章` : '最新文章'}
          </p>

          {results.length > 0 ? (
            <ul className="space-y-0.5">
              {results.map((post, index) => (
                <li key={post.slug}>
                  <button
                    type="button"
                    data-active={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => go(post.slug)}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      index === activeIndex ? 'bg-muted' : 'hover:bg-muted/60'
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand/15 to-brand-violet/15 text-brand">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {post.title}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        <span>{formatDate(post.date)}</span>
                        {post.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-brand">
                            #{tag}
                          </span>
                        ))}
                      </span>
                    </span>
                    {index === activeIndex && (
                      <CornerDownLeft className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-3 py-10 text-center text-sm text-muted-foreground">
              没有找到与「{query.trim()}」相关的文章
            </div>
          )}
        </div>

        {/* 底部快捷键提示 */}
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">↑</kbd>
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">↓</kbd>
              选择
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">↵</kbd>
              打开
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">esc</kbd>
            关闭
          </span>
        </div>
      </div>
    </div>
  );
}
