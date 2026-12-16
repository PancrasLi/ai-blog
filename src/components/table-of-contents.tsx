import type { TocHeading } from '@/lib/toc';

export function TableOfContents({
  headings,
  variant,
}: {
  headings: TocHeading[];
  variant: 'mobile' | 'desktop';
}) {
  if (headings.length === 0) return null;

  const list = (
    <ul className="space-y-1.5 text-sm">
      {headings.map((h) => (
        <li key={h.id} className={h.level === 3 ? 'pl-4' : ''}>
          <a
            href={`#${h.id}`}
            className="text-muted-foreground hover:text-foreground transition-colors line-clamp-2"
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );

  if (variant === 'mobile') {
    return (
      <details className="lg:hidden mb-8 rounded-lg border border-border p-4">
        <summary className="cursor-pointer text-sm font-semibold text-foreground">
          目录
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
        className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto border-l border-border pl-4 py-1"
        aria-label="文章目录"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          目录
        </p>
        {list}
      </nav>
    </aside>
  );
}
