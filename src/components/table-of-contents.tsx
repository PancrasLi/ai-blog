'use client';

import { useEffect, useRef, useState } from 'react';
import { List } from 'lucide-react';
import type { TocHeading } from '@/lib/toc';

const COPY = {
  zh: { contents: '目录', mobileTitle: '本文目录', navLabel: '文章目录' },
  en: { contents: 'Contents', mobileTitle: 'On this page', navLabel: 'Table of contents' },
} as const;

export function TableOfContents({
  headings,
  variant,
  locale = 'zh',
}: {
  headings: TocHeading[];
  variant: 'mobile' | 'desktop';
  locale?: 'zh' | 'en';
}) {
  const t = COPY[locale];
  const [activeId, setActiveId] = useState<string>('');
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());

  useEffect(() => {
    if (headings.length === 0) return;
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      // 找到当前滚动位置上方最近的标题
      let current = '';
      for (const el of elements) {
        const top = el.getBoundingClientRect().top;
        if (top <= 140) current = el.id;
        else break;
      }
      if (!current && window.scrollY < 200) current = '';
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [headings]);

  // 激活项滚出目录可视区域时，将其滚回可见（仅桌面端）
  useEffect(() => {
    if (variant !== 'desktop' || !activeId) return;
    const el = linkRefs.current.get(activeId);
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeId, variant]);

  if (headings.length === 0) return null;

  const closeMobile = () => {
    if (detailsRef.current) detailsRef.current.open = false;
  };

  const list = (
    <ul className="space-y-1 text-sm">
      {headings.map((h) => {
        const active = h.id === activeId;
        return (
          <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
            <a
              ref={(el) => {
                if (el) linkRefs.current.set(h.id, el);
                else linkRefs.current.delete(h.id);
              }}
              href={`#${h.id}`}
              onClick={variant === 'mobile' ? closeMobile : undefined}
              aria-current={active ? 'location' : undefined}
              className={`flex items-center rounded-md pl-3 pr-2 leading-snug line-clamp-2 transition-all duration-200 ${
                variant === 'mobile' ? 'min-h-11 py-2' : 'py-1'
              } ${
                active
                  ? 'border-l-2 border-brand bg-brand/[0.07] font-medium text-brand'
                  : 'border-l-2 border-transparent text-muted-foreground hover:border-border hover:text-foreground'
              }`}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (variant === 'mobile') {
    return (
      <details
        ref={detailsRef}
        className="lg:hidden mb-8 group rounded-xl border border-border bg-card/50 p-2 open:shadow-card sm:p-4"
      >
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-brand" aria-hidden="true" />
            {t.mobileTitle}
          </span>
          <span
            aria-hidden="true"
            className="text-xs font-normal text-muted-foreground transition-transform duration-200 group-open:rotate-180"
          >
            ▾
          </span>
        </summary>
        <nav className="mt-3" aria-label={t.navLabel}>
          {list}
        </nav>
      </details>
    );
  }

  return (
    <aside className="hidden lg:block">
      <nav
        className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto py-1"
        aria-label={t.navLabel}
      >
        <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <List className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
          {t.contents}
        </p>
        {list}
      </nav>
    </aside>
  );
}
