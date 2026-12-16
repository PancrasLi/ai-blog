import Link from 'next/link';
import { Languages } from 'lucide-react';
import { InigLogo } from '@/components/inig-logo';
import { ThemeToggle } from '@/components/theme-toggle';

const EN_NAV_LINKS = [
  { label: 'Articles', href: '/en' },
  { label: 'Topics', href: '/en/topics' },
];

export function EnHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 glass">
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <Link
          href="/en"
          className="group flex items-center rounded-lg py-1 transition-transform duration-300 hover:scale-[1.03]"
          aria-label="inig.ai English home"
        >
          <InigLogo className="h-7" />
        </Link>

        <div className="flex items-center gap-1">
          <div className="flex items-center gap-0.5 rounded-full border border-border/60 bg-muted/40 p-1">
            {EN_NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-background/60 hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 h-9 text-sm text-muted-foreground transition-all duration-200 hover:border-brand/40 hover:text-foreground"
            hrefLang="zh-CN"
          >
            <Languages className="h-4 w-4" />
            <span>简体中文</span>
          </Link>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
