import Link from 'next/link';
import { getGames } from '@/lib/games';
import { Reveal } from '@/components/reveal';
import { GamesExplorer } from '@/components/games-explorer';

export const metadata = {
  title: 'H5 游戏 | AI Blog',
  description: '优秀的 H5 网页游戏合集',
};

export default function EntertainmentPage() {
  const games = getGames();

  return (
    <div className="relative min-h-screen">
      <div className="container mx-auto max-w-6xl px-4 py-16">
        {/* 页面标题 */}
        <div className="relative mb-12 space-y-3 animate-fade-up lg:mb-16 lg:space-y-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 left-0 -z-10 h-56 w-[480px] max-w-full rounded-full bg-purple-500/15 blur-[100px]"
          />
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-purple-600 dark:text-purple-400">
              Playground
            </p>
            <h1 className="mb-2 text-4xl font-bold tracking-tight text-foreground lg:mb-3 lg:text-5xl">
              H5 <span className="text-gradient">游戏</span>
            </h1>
            <p className="text-xs font-medium text-muted-foreground lg:text-sm">
              创意来自 TAL/好未来 龙虾大赛
            </p>
          </div>
          <p className="text-base leading-relaxed text-muted-foreground lg:text-lg">
            优秀的网页游戏收集和创意游戏展示
          </p>
        </div>

        <Reveal>
          <GamesExplorer games={games} />
        </Reveal>

        <div className="mt-10 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            ← 返回博客首页
          </Link>
        </div>
      </div>
    </div>
  );
}
