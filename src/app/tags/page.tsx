import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Hash } from 'lucide-react';
import Link from 'next/link';
import { TagCloud } from '@/components/tag-cloud';
import { Reveal } from '@/components/reveal';
import { getAllTags } from '@/lib/posts';

export const metadata: Metadata = {
  title: '全部标签 - inig.ai',
  description: '按主题标签浏览 inig.ai 的全部学习文章',
  alternates: { canonical: '/tags' },
};

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <div className="relative mx-auto max-w-4xl space-y-8 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 -z-10 h-72 w-[640px] max-w-full -translate-x-1/2 rounded-full bg-brand-violet/15 blur-[110px]"
      />

      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            返回首页
          </Link>
          <Link
            href="/topics"
            className="inline-flex items-center gap-1.5 text-sm text-brand transition-colors hover:text-brand-violet"
          >
            按专题浏览
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </Reveal>

      <Reveal delay={60}>
        <div className="space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-brand">
            <Hash className="h-3.5 w-3.5" />
            Topics
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            全部<span className="text-gradient">标签</span>
          </h1>
          <p className="text-sm text-muted-foreground">{tags.length} 个标签，点击任意标签查看相关文章</p>
        </div>
      </Reveal>

      <Reveal delay={120}>
        <TagCloud tags={tags} />
      </Reveal>
    </div>
  );
}
