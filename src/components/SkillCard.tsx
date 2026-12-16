'use client';

import Link from 'next/link';
import { Star, Download, ArrowRight, Sparkles } from 'lucide-react';
import { getIconSVG } from '@/lib/iconUtils';

interface SkillCardProps {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  icon: string;
  rating: number;
  downloads: number;
  featured?: boolean;
}

export default function SkillCard({
  slug,
  title,
  description,
  category,
  icon,
  rating,
  downloads,
  featured = false,
}: SkillCardProps) {
  return (
    <Link href={`/skills/${slug}`} className="group block h-full">
      <div
        className={`
          gradient-border relative flex h-full flex-col gap-4 rounded-2xl border p-6
          backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card
          ${
            featured
              ? 'border-brand/30 bg-gradient-to-b from-brand/[0.06] to-card/60'
              : 'border-border/70 bg-card/60 hover:border-transparent'
          }
        `}
      >
        {/* 精选标识 */}
        {featured && (
          <div className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1">
            <Sparkles className="h-3 w-3 text-amber-500" />
            <span className="text-[11px] font-medium text-amber-600 dark:text-amber-300">
              精选
            </span>
          </div>
        )}

        {/* 图标与标题 */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border/70 bg-muted/60 transition-transform duration-300 group-hover:scale-105"
            dangerouslySetInnerHTML={{ __html: getIconSVG(icon) }}
          />
          <div className="min-w-0 flex-1 pr-12">
            <h3 className="font-semibold text-foreground transition-colors group-hover:text-brand line-clamp-1">
              {title}
            </h3>
            <p className="text-xs text-muted-foreground">{category}</p>
          </div>
        </div>

        {/* 描述 */}
        <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>

        {/* 底部统计 */}
        <div className="flex items-center justify-between border-t border-border/70 pt-4">
          <div className="inline-flex items-center gap-1 text-xs font-medium text-amber-500">
            <Star className="h-3.5 w-3.5 fill-current" />
            {rating.toFixed(1)}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Download className="h-3.5 w-3.5" />
              {downloads.toLocaleString()}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-brand" />
          </div>
        </div>
      </div>
    </Link>
  );
}
