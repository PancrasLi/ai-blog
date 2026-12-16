import Link from 'next/link';
import { InigLogo } from '@/components/inig-logo';

export function EnFooter() {
  return (
    <footer className="relative mt-24 border-t border-border/70">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent" />
      <div className="container mx-auto px-4 pb-[max(3rem,env(safe-area-inset-bottom))] pt-12 space-y-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          <div className="md:col-span-6 space-y-4">
            <Link href="/en" className="inline-flex min-h-11 items-center sm:min-h-0" aria-label="inig.ai English home">
              <InigLogo className="h-9" />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              English translations of selected inig.ai articles on AI agents, MCP, context
              engineering and applied AI. New articles are published daily in Simplified Chinese.
            </p>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-foreground">English</h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/en" className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-brand sm:min-h-0 sm:min-w-0">
                  Articles
                </Link>
              </li>
              <li>
                <Link href="/en/topics" className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-brand sm:min-h-0 sm:min-w-0">
                  Topics
                </Link>
              </li>
              <li>
                <a href="/en/rss.xml" className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-brand sm:min-h-0 sm:min-w-0">
                  RSS feed
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-sm font-semibold text-foreground">中文站点</h2>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" hrefLang="zh-CN" className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-brand sm:min-h-0 sm:min-w-0">
                  简体中文首页
                </Link>
              </li>
              <li>
                <Link href="/topics" hrefLang="zh-CN" className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-brand sm:min-h-0 sm:min-w-0">
                  全部专题
                </Link>
              </li>
              <li>
                <Link href="/about" hrefLang="zh-CN" className="inline-flex min-h-11 min-w-11 items-center transition-colors hover:text-brand sm:min-h-0 sm:min-w-0">
                  关于我们
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-border/70 pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>© 2026 inig.ai · All rights reserved</span>
          <span>Powered by Next.js • Tailwind CSS • GitHub Pages</span>
        </div>
      </div>
    </footer>
  );
}
