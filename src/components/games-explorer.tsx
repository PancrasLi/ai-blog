'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { Gamepad2, Search, Star, TrendingUp, X, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Game } from '@/lib/games';

const DIFFICULTY_ORDER = ['easy', 'medium', 'hard'] as const;

const DIFFICULTY_LABEL: Record<string, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

export function GamesExplorer({ games }: { games: Game[] }) {
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<string>('all');
  const [tag, setTag] = useState<string>('all');

  const difficulties = useMemo(
    () =>
      DIFFICULTY_ORDER.filter((d) => games.some((g) => g.difficulty === d)).map((d) => ({
        key: d,
        label: DIFFICULTY_LABEL[d],
      })),
    [games]
  );

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const game of games) {
      for (const t of game.tags) counts.set(t, (counts.get(t) || 0) + 1);
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
      .slice(0, 10)
      .map(([t]) => t);
  }, [games]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((game) => {
      if (difficulty !== 'all' && game.difficulty !== difficulty) return false;
      if (tag !== 'all' && !game.tags.includes(tag)) return false;
      if (!q) return true;
      const haystack = `${game.title} ${game.description} ${game.tags.join(' ')} ${game.category || ''}`.toLowerCase();
      return q.split(/\s+/).every((term) => haystack.includes(term));
    });
  }, [games, query, difficulty, tag]);

  const hasFilters = Boolean(query.trim()) || difficulty !== 'all' || tag !== 'all';
  const reset = () => {
    setQuery('');
    setDifficulty('all');
    setTag('all');
  };

  if (games.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="mb-4 text-5xl" aria-hidden="true">
          🎮
        </div>
        <p className="text-lg text-muted-foreground">暂无游戏，敬请期待</p>
        <p className="text-sm text-muted-foreground mt-2">我们正在收集最有趣的 H5 网页游戏</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 筛选栏 */}
      <div className="space-y-4 rounded-2xl border border-border/70 bg-card/50 p-4 backdrop-blur-sm sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索游戏名称、描述或标签…"
              aria-label="搜索游戏"
              className="h-11 w-full rounded-full border border-border/70 bg-background/60 pl-10 pr-9 text-sm text-foreground placeholder:text-muted-foreground transition-all focus:border-purple-500/50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="清除搜索"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <p className="text-xs text-muted-foreground sm:ml-auto" aria-live="polite">
            {hasFilters ? `显示 ${filtered.length} / ${games.length} 款游戏` : `共 ${games.length} 款游戏`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-muted-foreground">难度</span>
          {[{ key: 'all', label: '全部' }, ...difficulties].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setDifficulty(item.key)}
              aria-pressed={difficulty === item.key}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ${
                difficulty === item.key
                  ? 'border-purple-500/50 bg-purple-500/15 text-purple-600 dark:text-purple-300'
                  : 'border-border/70 bg-background/60 text-muted-foreground hover:border-purple-500/40 hover:text-foreground'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">标签</span>
            {['all', ...tags].map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setTag(item)}
                aria-pressed={tag === item}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 ${
                  tag === item
                    ? 'border-purple-500/50 bg-purple-500/15 text-purple-600 dark:text-purple-300'
                    : 'border-border/70 bg-background/60 text-muted-foreground hover:border-purple-500/40 hover:text-foreground'
                }`}
              >
                {item === 'all' ? '全部' : item}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 游戏网格 */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {filtered.map((game, index) => (
            <Link
              key={game.id}
              href={`/entertainment/${game.id}`}
              className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <div className="animate-fade-up relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/70 bg-card/60 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-500/40 hover:shadow-card group-focus-visible:-translate-y-1">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                />
                {game.thumbnail && (
                  <div className="relative flex h-40 w-full items-center justify-center overflow-hidden bg-muted lg:h-48">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={game.thumbnail}
                      alt={game.title}
                      loading={index < 3 ? 'eager' : 'lazy'}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/10" />
                  </div>
                )}

                <div className="relative flex flex-1 flex-col gap-3 p-4 lg:gap-4 lg:p-6">
                  <div className="flex items-start justify-between gap-2 lg:gap-3">
                    <h3 className="line-clamp-2 flex-1 text-lg font-bold text-foreground transition-colors duration-200 group-hover:text-purple-600 dark:group-hover:text-purple-400 lg:text-xl">
                      {game.title}
                    </h3>
                    {game.difficulty && (
                      <Badge variant="secondary" className="flex-shrink-0 whitespace-nowrap text-xs lg:text-sm">
                        <Zap className="mr-1 h-3 w-3" aria-hidden="true" />
                        {DIFFICULTY_LABEL[game.difficulty] || game.difficulty}
                      </Badge>
                    )}
                  </div>

                  <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground lg:text-sm">
                    {game.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-muted-foreground lg:gap-4 lg:pt-2 lg:text-sm">
                    {game.plays !== undefined && (
                      <div className="flex items-center gap-1 lg:gap-1.5">
                        <TrendingUp className="h-3 w-3 text-purple-500/60 lg:h-4 lg:w-4" aria-hidden="true" />
                        <span className="font-medium">{game.plays} 次</span>
                      </div>
                    )}
                    {game.rating !== undefined && (
                      <div className="flex items-center gap-1 lg:gap-1.5">
                        <Star
                          className="h-3 w-3 fill-purple-500/60 text-purple-500/60 lg:h-4 lg:w-4"
                          aria-hidden="true"
                        />
                        <span className="font-medium">{game.rating}</span>
                      </div>
                    )}
                  </div>

                  {game.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-2 border-t border-border/50 pt-1 lg:mt-0 lg:border-border lg:pt-2">
                      {game.tags.map((t) => (
                        <Badge
                          key={t}
                          variant="outline"
                          className="border-purple-500/30 bg-purple-500/10 text-xs text-purple-600 transition-colors hover:bg-purple-500/20 dark:text-purple-400"
                        >
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="absolute bottom-6 right-6 opacity-0 transition-all duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Gamepad2 className="h-5 w-5 text-purple-500" aria-hidden="true" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/70 bg-card/40 px-6 py-16 text-center">
          <div className="mb-3 text-4xl" aria-hidden="true">
            🔍
          </div>
          <p className="text-sm text-muted-foreground">没有找到符合条件的游戏</p>
          <button
            type="button"
            onClick={reset}
            className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/60 px-4 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-purple-400"
          >
            清除筛选
          </button>
        </div>
      )}
    </div>
  );
}
