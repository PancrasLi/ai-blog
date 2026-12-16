'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ThemeToggle } from '@/components/theme-toggle';
import { openSearchDialog } from '@/components/search-dialog';
import { Button } from '@/components/ui/button';
import { Menu, Search, X, ArrowUpRight } from 'lucide-react';
import { InigLogo } from '@/components/inig-logo';
import { useEffect, useState } from 'react';

const NAV_LINKS: { label: string; href: string; external?: boolean; lang?: string }[] = [
  { label: '博客', href: '/' },
  { label: '教育', href: '/education' },
  { label: '娱乐', href: '/entertainment' },
  { label: 'Skills', href: '/skills' },
  { label: '标签', href: '/tags' },
  { label: 'EN', href: '/en', lang: 'en' },
  { label: '关于', href: 'https://github.com/PancrasLi/ai-blog#readme', external: true },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 路由变化时关闭移动端菜单
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // ESC 关闭移动端菜单
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const isActive = (href: string) =>
    href === '/'
      ? pathname === '/' ||
        pathname.startsWith('/page/') ||
        pathname.startsWith('/posts/') ||
        pathname.startsWith('/topics')
      : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'border-b border-border/70 glass shadow-sm shadow-black/[0.03]'
          : 'border-b border-transparent bg-background/80 backdrop-blur-md'
      }`}
    >
      <nav className="container mx-auto px-4 h-16 flex items-center justify-between gap-3" aria-label="主导航">
        {/* Logo */}
        <Link
          href="/"
          className="group flex items-center rounded-lg py-1 transition-transform duration-300 hover:scale-[1.03]"
          aria-label="inig.ai 首页"
        >
          <InigLogo className="h-7" />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-0.5 rounded-full border border-border/60 bg-muted/40 p-1">
          {NAV_LINKS.map((link) => {
            const active = !link.external && isActive(link.href);
            const cls = `relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all duration-200 ${
              active
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground hover:bg-background/60'
            }`;
            return link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cls}
              >
                {link.label}
                <ArrowUpRight className="h-3 w-3 opacity-60" />
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className={cls}
                aria-current={active ? 'page' : undefined}
                hrefLang={link.lang}
              >
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearchDialog}
            className="group inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-2.5 sm:px-3 h-9 text-sm text-muted-foreground hover:text-foreground hover:border-brand/40 hover:shadow-glow-sm transition-all duration-200"
            aria-label="搜索文章"
          >
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">搜索</span>
            <kbd className="hidden lg:inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-sans text-muted-foreground group-hover:text-foreground">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden rounded-full h-9 w-9"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileMenuOpen}
            aria-controls="zh-mobile-menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <div
        id="zh-mobile-menu"
        className={`md:hidden overflow-hidden border-border/70 glass transition-all duration-300 ease-out ${
          mobileMenuOpen ? 'max-h-96 border-t opacity-100' : 'max-h-0 opacity-0 border-t-0'
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <div className="container mx-auto px-4 py-3 space-y-1">
          {NAV_LINKS.map((link) => {
            const active = !link.external && isActive(link.href);
            const cls = `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
              active ? 'bg-muted text-foreground' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
            }`;
            const tabIndex = mobileMenuOpen ? 0 : -1;
            return link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cls}
                tabIndex={tabIndex}
              >
                {link.label}
                <ArrowUpRight className="h-4 w-4 opacity-60" />
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className={cls}
                onClick={() => setMobileMenuOpen(false)}
                hrefLang={link.lang}
                tabIndex={tabIndex}
                aria-current={active ? 'page' : undefined}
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
