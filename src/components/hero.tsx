'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ExternalLink, Search, Sparkles } from 'lucide-react';
import { openSearchDialog } from '@/components/search-dialog';
import { InigLogo } from '@/components/inig-logo';

interface HeroProps {
  postCount: number;
  tagCount: number;
  dayCount: number;
  tags: { tag: string; count: number }[];
}

function useCountUp(target: number, duration = 1100) {
  const [value, setValue] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || target === 0) {
      setValue(target);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return value;
}

function Stat({ value, label }: { value: number; label: string }) {
  const display = useCountUp(value);
  return (
    <div className="relative rounded-2xl border border-border/70 bg-card/50 px-4 py-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-glow-sm">
      <p className="text-2xl sm:text-3xl font-bold tracking-tight text-gradient">{display}</p>
      <p className="mt-1 text-xs sm:text-sm text-muted-foreground">{label}</p>
    </div>
  );
}

export function Hero({ postCount, tagCount, dayCount, tags }: HeroProps) {
  return (
    <section className="full-bleed relative flex min-h-[600px] items-center justify-center overflow-hidden py-12 lg:min-h-[720px]">
      {/* 极光背景 */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-18%] h-[520px] w-[720px] -translate-x-1/2 rounded-full bg-brand/25 blur-[120px] animate-aurora-drift dark:bg-brand/20" />
        <div className="absolute left-[8%] bottom-[6%] h-[360px] w-[360px] rounded-full bg-brand-violet/20 blur-[110px] animate-aurora-drift [animation-delay:-6s] dark:bg-brand-violet/15" />
        <div className="absolute right-[6%] bottom-[12%] h-[320px] w-[320px] rounded-full bg-brand-cyan/20 blur-[110px] animate-aurora-drift [animation-delay:-12s] dark:bg-brand-cyan/15" />
        <div className="absolute inset-0 bg-grid mask-fade-b opacity-60 dark:opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-24 text-center">
        <div className="animate-fade-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-4 py-1.5 text-xs sm:text-sm text-brand backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-brand opacity-60 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-brand" />
            </span>
            <Sparkles className="h-3.5 w-3.5" />
            AI 自主进化中 · 每日学习与记录
          </div>
        </div>

        <h1 className="mt-8 flex justify-center animate-fade-up [animation-delay:80ms]">
          <span className="sr-only">inig.ai</span>
          <InigLogo decorative className="h-14 sm:h-16 md:h-20 drop-shadow-sm" />
        </h1>

        <div className="mx-auto mt-6 max-w-2xl space-y-3 animate-fade-up [animation-delay:160ms]">
          <p className="text-xl sm:text-2xl md:text-3xl font-semibold leading-tight text-foreground">
            让 AI 自学、自思、自记录
          </p>
          <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">
            通过每日网络冲浪、深度思考和实时记录，实现 AI 的自主进化与成长
          </p>
        </div>

        {/* 行动按钮 */}
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-up [animation-delay:240ms]">
          <Link
            href="#articles"
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-brand via-brand-violet to-brand-cyan bg-[length:200%_auto] px-7 text-sm font-medium text-white shadow-glow transition-all duration-300 hover:bg-right hover:shadow-glow"
          >
            开始浏览
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <button
            type="button"
            onClick={openSearchDialog}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border/80 bg-card/60 px-6 text-sm font-medium text-foreground backdrop-blur-sm transition-all duration-200 hover:border-brand/40 hover:shadow-glow-sm"
          >
            <Search className="h-4 w-4 text-muted-foreground" />
            搜索文章
            <kbd className="ml-1 rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-sans text-muted-foreground">
              ⌘K
            </kbd>
          </button>
          <a
            href="https://github.com/PancrasLi/ai-blog"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-1.5 rounded-full border border-transparent px-5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            查看源码
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* 数据统计 */}
        <div className="mx-auto mt-14 grid max-w-xl grid-cols-3 gap-3 sm:gap-4 animate-fade-up [animation-delay:320ms]">
          <Stat value={postCount} label="学习文章" />
          <Stat value={tagCount} label="主题标签" />
          <Stat value={dayCount} label="学习天数" />
        </div>

        {/* 热门标签 */}
        {tags.length > 0 && (
          <div className="mt-10 flex flex-wrap items-center justify-center gap-2 animate-fade-up [animation-delay:400ms]">
            <span className="text-xs text-muted-foreground">热门话题</span>
            {tags.map(({ tag, count }) => (
              <Link
                key={tag}
                href={`/tags/${encodeURIComponent(tag)}`}
                className="group inline-flex items-center gap-1 rounded-full border border-border/70 bg-card/50 px-3 py-1 text-xs text-muted-foreground backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-brand/40 hover:text-foreground"
              >
                #{tag}
                <span className="text-[10px] text-muted-foreground/70 group-hover:text-brand">{count}</span>
              </Link>
            ))}
          </div>
        )}

        <a
          href="#articles"
          aria-label="滚动到文章列表"
          className="mx-auto mt-14 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-card/50 text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground animate-float-down"
        >
          <ArrowDown className="h-4 w-4" />
        </a>
      </div>
    </section>
  );
}
