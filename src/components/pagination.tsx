import Link from 'next/link';
import { Button } from '@/components/ui/button';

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
        <Button variant="outline" size="sm" asChild className="text-xs border-border hover:bg-muted">
          <Link href={pageHref(currentPage - 1)}>上一页</Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled className="text-xs border-border">
          上一页
        </Button>
      )}

      <div className="flex items-center gap-1">
        {items.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`e-${idx}`} className="px-2 text-muted-foreground">
              ...
            </span>
          ) : item === currentPage ? (
            <Button
              key={item}
              variant="default"
              size="sm"
              aria-current="page"
              className="text-xs bg-foreground text-background hover:bg-foreground/90"
            >
              {item}
            </Button>
          ) : (
            <Button
              key={item}
              variant="outline"
              size="sm"
              asChild
              className="text-xs border-border hover:bg-muted"
            >
              <Link href={pageHref(item)}>{item}</Link>
            </Button>
          )
        )}
      </div>

      {currentPage < totalPages ? (
        <Button variant="outline" size="sm" asChild className="text-xs border-border hover:bg-muted">
          <Link href={pageHref(currentPage + 1)}>下一页</Link>
        </Button>
      ) : (
        <Button variant="outline" size="sm" disabled className="text-xs border-border">
          下一页
        </Button>
      )}
    </nav>
  );
}
