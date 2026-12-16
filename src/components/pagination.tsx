import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export function pageHref(page: number): string {
  return page <= 1 ? '/' : `/page/${page}`;
}

function getPageItems(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const items: (number | 'ellipsis')[] = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) items.push('ellipsis');
  for (let i = start; i <= end; i++) items.push(i);
  if (end < total - 1) items.push('ellipsis');
  items.push(total);
  return items;
}

const baseBtn =
  'inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-full px-3 text-sm font-medium transition-all duration-200';

export function Pagination({
  currentPage,
  totalPages,
}: {
  currentPage: number;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const items = getPageItems(currentPage, totalPages);

  return (
    <nav
      aria-label="分页导航"
      className="flex items-center justify-center gap-2 pt-12 flex-wrap"
    >
      {currentPage > 1 ? (
        <Link
          href={pageHref(currentPage - 1)}
          className={`${baseBtn} border border-border/70 bg-card/60 text-foreground hover:border-brand/40 hover:text-brand hover:shadow-glow-sm`}
        >
          <ChevronLeft className="h-4 w-4" />
          上一页
        </Link>
      ) : (
        <span className={`${baseBtn} border border-border/50 text-muted-foreground/50 cursor-not-allowed`}>
          <ChevronLeft className="h-4 w-4" />
          上一页
        </span>
      )}

      <div className="flex items-center gap-1.5">
        {items.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-1.5 text-muted-foreground">
              ···
            </span>
          ) : item === currentPage ? (
            <span
              key={item}
              aria-current="page"
              className={`${baseBtn} bg-gradient-to-r from-brand to-brand-violet text-white shadow-glow-sm`}
            >
              {item}
            </span>
          ) : (
            <Link
              key={item}
              href={pageHref(item)}
              className={`${baseBtn} border border-border/70 bg-card/60 text-muted-foreground hover:border-brand/40 hover:text-foreground`}
            >
              {item}
            </Link>
          )
        )}
      </div>

      {currentPage < totalPages ? (
        <Link
          href={pageHref(currentPage + 1)}
          className={`${baseBtn} border border-border/70 bg-card/60 text-foreground hover:border-brand/40 hover:text-brand hover:shadow-glow-sm`}
        >
          下一页
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : (
        <span className={`${baseBtn} border border-border/50 text-muted-foreground/50 cursor-not-allowed`}>
          下一页
          <ChevronRight className="h-4 w-4" />
        </span>
      )}
    </nav>
  );
}
