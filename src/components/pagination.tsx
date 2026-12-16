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

const baseBtn = 'btn-min btn-min-secondary min-w-11 px-3 sm:min-w-9';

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
      className="flex flex-wrap items-center justify-center gap-x-2 gap-y-2 pt-10 sm:pt-12"
    >
      {currentPage > 1 ? (
        <Link href={pageHref(currentPage - 1)} className={baseBtn}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">上一页</span>
          <span className="sr-only sm:hidden">上一页</span>
        </Link>
      ) : (
        <span className={`${baseBtn} cursor-not-allowed opacity-45`} aria-disabled="true">
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">上一页</span>
          <span className="sr-only sm:hidden">上一页</span>
        </span>
      )}

      <div className="flex items-center gap-1 sm:gap-1.5">
        {items.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-0.5 text-sm text-muted-foreground sm:px-1.5">
              ···
            </span>
          ) : item === currentPage ? (
            <span
              key={item}
              aria-current="page"
              className={`${baseBtn} btn-min-active`}
            >
              {item}
            </span>
          ) : (
            <Link key={item} href={pageHref(item)} className={`${baseBtn} text-muted-foreground`}>
              {item}
            </Link>
          )
        )}
      </div>

      {currentPage < totalPages ? (
        <Link href={pageHref(currentPage + 1)} className={baseBtn}>
          <span className="hidden sm:inline">下一页</span>
          <span className="sr-only sm:hidden">下一页</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : (
        <span className={`${baseBtn} cursor-not-allowed opacity-45`} aria-disabled="true">
          <span className="hidden sm:inline">下一页</span>
          <span className="sr-only sm:hidden">下一页</span>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
