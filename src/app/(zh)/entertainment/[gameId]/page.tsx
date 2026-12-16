import { getGameById, getGameIds } from '@/lib/games';
import Link from 'next/link';
import { notFound } from 'next/navigation';

interface PageProps {
  params: Promise<{
    gameId: string;
  }>;
}

export async function generateStaticParams() {
  const gameIds = getGameIds();
  return gameIds.map((gameId) => ({
    gameId,
  }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps) {
  const resolvedParams = await params;
  const game = getGameById(resolvedParams.gameId);

  if (!game) {
    return {
      title: 'Not Found',
      description: 'The game you are looking for does not exist.',
    };
  }

  const url = `/entertainment/${resolvedParams.gameId}`;
  const description = game.description || `在线游玩 ${game.title}`;
  return {
    title: `${game.title} | H5 游戏`,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${game.title} | H5 游戏`,
      description,
      url,
      type: 'website',
      siteName: 'inig.ai',
      locale: 'zh_CN',
    },
  };
}

export default async function GamePage({ params }: PageProps) {
  const resolvedParams = await params;
  const game = getGameById(resolvedParams.gameId);

  if (!game) {
    notFound();
  }

  return (
    <div className="animate-fade-up flex min-h-[calc(100vh-4rem)] flex-col">
      {/* 顶部信息栏 */}
      <div className="sticky top-16 z-40 -mx-4 border-b border-border/70 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <nav aria-label="面包屑" className="mb-1 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link href="/" className="transition-colors hover:text-foreground">
                首页
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/entertainment" className="transition-colors hover:text-foreground">
                H5 游戏
              </Link>
              <span aria-hidden="true">/</span>
              <span className="truncate text-foreground/80">{game.title}</span>
            </nav>
            <h1 className="truncate text-xl font-bold text-foreground sm:text-2xl">{game.title}</h1>
            <p className="line-clamp-1 text-xs text-muted-foreground sm:text-sm">{game.description}</p>
          </div>
          <Link
            href="/entertainment"
            className="ml-2 inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-sm text-muted-foreground transition-all duration-200 hover:border-brand/40 hover:text-foreground"
          >
            ← 返回
          </Link>
        </div>
      </div>

      {/* 主游戏区域 */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-4 py-4 lg:flex-row">
        {/* 游戏播放区域 */}
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="h-[60vh] min-h-[360px] overflow-hidden rounded-xl border border-border bg-black shadow-card lg:h-[75vh] lg:min-h-[520px]">
            <iframe
              src={`/games/${game.file}`}
              title={game.title}
              className="h-full w-full border-0"
              sandbox="allow-scripts allow-same-origin"
              allowFullScreen
            />
          </div>
        </div>

        {/* 侧边栏信息 */}
        <aside className="flex w-full flex-col gap-4 lg:w-80 lg:overflow-y-auto lg:pb-0" aria-label="游戏信息">
          <div className="flex-shrink-0 rounded-xl border border-border/70 bg-card/50 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold text-foreground">游戏信息</h2>
            <div className="space-y-2 text-xs">
              {game.difficulty && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">难度</span>
                  <span className="font-medium text-foreground">
                    {game.difficulty === 'easy'
                      ? '简单'
                      : game.difficulty === 'medium'
                      ? '中等'
                      : '困难'}
                  </span>
                </div>
              )}
              {game.category && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">分类</span>
                  <span className="font-medium text-foreground">{game.category}</span>
                </div>
              )}
              {game.plays !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">热度</span>
                  <span className="font-medium text-foreground">{game.plays}</span>
                </div>
              )}
              {game.rating !== undefined && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">评分</span>
                  <span className="font-medium text-foreground">{game.rating} ⭐</span>
                </div>
              )}
            </div>
          </div>

          {game.tags.length > 0 && (
            <div className="flex-shrink-0 rounded-xl border border-border/70 bg-card/50 p-4 backdrop-blur-sm">
              <h2 className="mb-3 text-sm font-semibold text-foreground">标签</h2>
              <div className="flex flex-wrap gap-2">
                {game.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-border/70 bg-background px-2 py-1 text-xs text-muted-foreground"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex-shrink-0 rounded-xl border border-border/70 bg-card/50 p-4 backdrop-blur-sm">
            <h2 className="mb-3 text-sm font-semibold text-foreground">操作提示</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              使用键盘和鼠标操作游戏。每个游戏的控制方式可能不同，请按照游戏内提示操作。
            </p>
          </div>

          <div className="flex-shrink-0">
            <Link
              href="/entertainment"
              className="block w-full rounded-xl border border-border/70 bg-card/60 px-4 py-2 text-center text-sm font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
            >
              返回游戏列表
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
