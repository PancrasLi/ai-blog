'use client';

import { useEffect, useState } from 'react';
import { List } from 'lucide-react';
import type { TocHeading } from '@/lib/toc';

export function TableOfContents({
  headings,
  variant,
}: {
  headings: TocHeading[];
  variant: 'mobile' | 'desktop';
}) {
  const [activeId, setActiveId] = useState<string>('');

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

  if (headings.length === 0) return null;

  const list = (
    <ul className="space-y-1 text-sm">
      {headings.map((h) => {
        const active = h.id === activeId;
        return (
          <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
            <a
              href={`#${h.id}`}
              aria-current={active ? 'location' : undefined}
              className={`block rounded-md py-1 pl-3 pr-2 leading-snug line-clamp-2 transition-all duration-200 ${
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
      <details className="lg:hidden mb-8 group rounded-2xl border border-border/70 bg-card/50 backdrop-blur-sm p-4 open:shadow-card">
        <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 text-brand" />
            本文目录
          </span>
          <span className="text-xs font-normal text-muted-foreground transition-transform duration-200 group-open:rotate-180">
            ▾
          </span>
        </summary>
        <nav className="mt-3" aria-label="文章目录">
          {list}
        </nav>
      </details>
    );
  }

  return (
    <aside className="hidden lg:block">
      <nav
        className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto py-1"
        aria-label="文章目录"
      >
        <p className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          <List className="h-3.5 w-3.5 text-brand" />
          目录
        </p>
        {list}
      </nav>
    </aside>
  );
}
