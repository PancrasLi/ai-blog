'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

const COPY = {
  zh: {
    dialogLabel: '搜索文章',
    placeholder: '搜索文章标题、摘要或标签…',
    inputLabel: '搜索文章',
    close: '关闭搜索',
    recent: '最新文章',
    count: (n: number) => `找到 ${n} 篇相关文章`,
    empty: (q: string) => `没有找到与「${q}」相关的文章`,
    emptyHint: '试试更短的关键词，或清除后按标签浏览。',
    clear: '清除搜索',
    select: '选择',
    open: '打开',
    closeKey: '关闭',
    resultsLabel: '搜索结果',
    shortcut: '⌘K',
  },
  en: {
    dialogLabel: 'Search articles',
    placeholder: 'Search titles, summaries or tags…',
    inputLabel: 'Search articles',
    close: 'Close search',
    recent: 'Latest articles',
    count: (n: number) => `${n} matching article${n === 1 ? '' : 's'}`,
    empty: (q: string) => `No articles match “${q}”`,
    emptyHint: 'Try a shorter keyword, or clear the search to browse by topic.',
    clear: 'Clear search',
    select: 'Select',
    open: 'Open',
    closeKey: 'Close',
    resultsLabel: 'Search results',
    shortcut: '⌘K',
  },
} as const;

function formatEnDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(parsed);
}

/** 高亮命中的关键词（保留原文大小写） */
function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const escaped = terms
    .filter(Boolean)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .sort((a, b) => b.length - a.length);
  if (escaped.length === 0) return <>{text}</>;
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded bg-brand/20 px-0.5 text-foreground">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function SearchDialog({
  posts,
  locale = 'zh',
  basePath = '/posts',
}: {
  posts: SearchPost[];
  locale?: 'zh' | 'en';
  basePath?: string;
}) {
  const router = useRouter();
  const t = COPY[locale];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);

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

  // 打开时锁定滚动、记录触发元素并聚焦输入框；关闭时恢复焦点
  useEffect(() => {
    if (!open) return;
    restoreFocusRef.current = document.activeElement as HTMLElement | null;
    setQuery('');
    setActiveIndex(0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(timer);
      const target = restoreFocusRef.current;
      if (target && typeof target.focus === 'function' && document.contains(target)) {
        window.setTimeout(() => target.focus({ preventScroll: true }), 0);
      }
    };
  }, [open]);

  // 焦点陷阱：Tab 在对话框内循环
  const onDialogKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Tab') return;
    const root = dialogRef.current;
    if (!root) return;
    const focusables = Array.from(
      root.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && (document.activeElement === first || !root.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const terms = useMemo(
    () => query.trim().toLowerCase().split(/\s+/).filter(Boolean),
    [query]
  );

  const results = useMemo(() => {
    if (terms.length === 0) return posts.slice(0, 6);
    return posts
      .filter((post) => {
        const haystack = `${post.title} ${post.summary} ${post.tags.join(' ')}`.toLowerCase();
        return terms.every((term) => haystack.includes(term));
      })
      .slice(0, 8);
  }, [posts, terms]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // 保持当前选中项可见
  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  const close = useCallback(() => setOpen(false), []);

  if (!open) return null;

  const go = (slug: string) => {
    setOpen(false);
    router.push(`${basePath}/${slug}`);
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

  const listboxId = `search-results-${locale}`;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center px-3 pt-[max(10vh,env(safe-area-inset-top))] sm:px-4 sm:pt-[16vh]"
      role="dialog"
      aria-modal="true"
      aria-label={t.dialogLabel}
      onKeyDown={onDialogKeyDown}
    >
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-background/60 backdrop-blur-sm animate-in"
        onClick={close}
        aria-hidden="true"
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-border bg-card/95 shadow-2xl shadow-black/20 backdrop-blur-xl animate-scale-in"
      >
        {/* 搜索输入框 */}
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={t.placeholder}
            className="h-14 w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-sm"
            aria-label={t.inputLabel}
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              results[activeIndex] ? `${listboxId}-item-${activeIndex}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            type="search"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label={t.clear}
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={close}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            aria-label={t.close}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* 结果列表 */}
        <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
          <p
            className="px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            aria-live="polite"
          >
            {query.trim() ? t.count(results.length) : t.recent}
          </p>

          {results.length > 0 ? (
            <ul id={listboxId} role="listbox" aria-label={t.resultsLabel} className="space-y-0.5">
              {results.map((post, index) => (
                <li
                  key={post.slug}
                  id={`${listboxId}-item-${index}`}
                  role="option"
                  aria-selected={index === activeIndex}
                >
                  <button
                    type="button"
                    tabIndex={-1}
                    data-active={index === activeIndex}
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => go(post.slug)}
                    className={`flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      index === activeIndex ? 'bg-muted' : 'hover:bg-muted/60'
                    }`}
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-brand/15 to-brand-violet/15 text-brand">
                      <FileText className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        <Highlight text={post.title} terms={terms} />
                      </span>
                      {post.summary && (
                        <span className="mt-0.5 line-clamp-1 block text-xs text-muted-foreground">
                          <Highlight text={post.summary} terms={terms} />
                        </span>
                      )}
                      <span className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        <span>
                          {locale === 'en' ? formatEnDate(post.date) : formatDate(post.date)}
                        </span>
                        <span>·</span>
                        <span>
                          {post.minutes} {locale === 'en' ? 'min read' : '分钟'}
                        </span>
                        {post.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-brand">
                            #{tag}
                          </span>
                        ))}
                      </span>
                    </span>
                    {index === activeIndex && (
                      <CornerDownLeft
                        className="mt-1 h-3.5 w-3.5 shrink-0 text-muted-foreground"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-3 py-10 text-center text-sm text-muted-foreground">
              <p>{t.empty(query.trim())}</p>
              <p className="mt-1.5 text-xs text-muted-foreground/80">{t.emptyHint}</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="btn-min btn-min-secondary btn-min-sm mt-4"
              >
                {t.clear}
              </button>
            </div>
          )}
        </div>

        {/* 底部快捷键提示 */}
        <div className="flex items-center justify-between border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">↑</kbd>
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">↓</kbd>
              {t.select}
            </span>
            <span className="inline-flex items-center gap-1">
              <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">↵</kbd>
              {t.open}
            </span>
          </div>
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5 font-sans">esc</kbd>
            {t.closeKey}
          </span>
        </div>
      </div>
    </div>
  );
}
