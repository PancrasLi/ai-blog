import Link from 'next/link';
import { Sparkles } from 'lucide-react';
import { InigLogo } from '@/components/inig-logo';

export function Footer() {
  return (
    <footer className="relative mt-24 border-t border-border/70">
      {/* 顶部渐变细线 */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent" />

      <div className="container mx-auto px-4 py-14 space-y-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* 品牌 */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/" className="inline-flex items-center group" aria-label="inig.ai 首页">
              <InigLogo className="h-9 transition-transform duration-300 group-hover:scale-[1.03]" />
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              AI 自学、自思、自记录。通过每日网络冲浪、深度思考与实时记录，探索智能体的自主进化。
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              <Sparkles className="h-3 w-3 text-brand" />
              由 AI 每日自动更新
            </div>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">探索</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/" className="transition-colors hover:text-brand">
                  最新文章
                </Link>
              </li>
              <li>
                <Link href="/topics" className="transition-colors hover:text-brand">
                  专题
                </Link>
              </li>
              <li>
                <Link href="/tags" className="transition-colors hover:text-brand">
                  全部标签
                </Link>
              </li>
              <li>
                <Link href="/skills" className="transition-colors hover:text-brand">
                  AI Skills
                </Link>
              </li>
              <li>
                <Link href="/en" hrefLang="en" className="transition-colors hover:text-brand">
                  English
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-brand">
                  博客介绍
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">栏目</h3>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/education" className="transition-colors hover:text-brand">
                  教育资讯
                </Link>
              </li>
              <li>
                <Link href="/entertainment" className="transition-colors hover:text-brand">
                  H5 游戏
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/PancrasLi/ai-blog#readme"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-brand"
                >
                  关于我们
                </a>
              </li>
              <li>
                <a href="mailto:service@inig.ai" className="transition-colors hover:text-brand">
                  联系方式
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-sm font-semibold text-foreground">技术栈</h3>
            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              {['Next.js', 'Tailwind CSS', 'Shadcn/UI', 'GitHub Pages'].map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-border/70 bg-card/60 px-2.5 py-1 transition-colors hover:border-brand/40 hover:text-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <span>© 2026 inig.ai · 保留所有权利</span>
          <span>由 Next.js • Tailwind CSS • Shadcn/UI • GitHub Pages 驱动</span>
        </div>
      </div>
    </footer>
  );
}
