'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Languages, Menu, Search, X } from 'lucide-react';
import { InigLogo } from '@/components/inig-logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { openSearchDialog } from '@/components/search-dialog';

const EN_NAV_LINKS = [
  { label: 'Articles', href: '/en' },
  { label: 'Topics', href: '/en/topics' },
];

export function EnHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isActive = (href: string) =>
    href === '/en'
      ? pathname === '/en' || pathname.startsWith('/en/posts/')
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-border/70 glass shadow-sm shadow-black/[0.03]'
          : 'border-b border-border/60 bg-background/80 backdrop-blur-md'
      }`}
    >
      <nav
        className="container mx-auto flex h-16 items-center justify-between gap-3 px-4"
        aria-label="Primary"
      >
        <Link
          href="/en"
          className="group flex items-center rounded-lg py-1 transition-transform duration-300 hover:scale-[1.03]"
          aria-label="inig.ai English home"
        >
          <InigLogo className="h-7" />
        </Link>

        <div className="hidden items-center gap-0.5 rounded-full border border-border/60 bg-muted/40 p-1 sm:flex">
          {EN_NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-background/60 hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearchDialog}
            className="group inline-flex h-9 items-center gap-2 rounded-full border border-border/70 bg-card/60 px-2.5 text-sm text-muted-foreground transition-all duration-200 hover:border-brand/40 hover:text-foreground hover:shadow-glow-sm sm:px-3"
            aria-label="Search articles"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden items-center rounded border border-border bg-muted px-1.5 py-0.5 font-sans text-[10px] text-muted-foreground group-hover:text-foreground lg:inline-flex">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-2.5 text-sm text-muted-foreground transition-all duration-200 hover:border-brand/40 hover:text-foreground sm:px-3"
            hrefLang="zh-CN"
            aria-label="Switch to Simplified Chinese"
          >
            <Languages className="h-4 w-4" aria-hidden="true" />
            <span className="hidden md:inline">简体中文</span>
          </Link>

          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-full sm:hidden"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="en-mobile-menu"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        id="en-mobile-menu"
        className={`overflow-hidden border-border/70 glass transition-all duration-300 ease-out sm:hidden ${
          mobileMenuOpen ? 'max-h-64 border-t opacity-100' : 'max-h-0 border-t-0 opacity-0'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="container mx-auto space-y-1 px-4 py-3">
          {EN_NAV_LINKS.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                tabIndex={mobileMenuOpen ? 0 : -1}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-muted text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </div>
    </header>
  );
}
