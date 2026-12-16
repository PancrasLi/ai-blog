import type { Metadata } from 'next';
import Link from 'next/link';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: '404 - 页面未找到 | inig.ai',
  description: 'The page you are looking for could not be found.',
};

export default function GlobalNotFound() {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-background font-sans antialiased flex items-center justify-center">
        <main className="mx-auto max-w-md space-y-5 px-6 py-16 text-center">
          <p className="text-6xl font-bold tracking-tight text-gradient">404</p>
          <h1 className="text-xl font-semibold text-foreground">
            页面未找到 · Page not found
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            你访问的页面不存在或已被移动。
            <br />
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="inline-flex items-center rounded-full border border-border/70 bg-card/60 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-brand/40 hover:text-brand"
            >
              返回中文首页
            </Link>
            <Link
              href="/en"
              hrefLang="en"
              className="inline-flex items-center rounded-full border border-brand/30 bg-brand/[0.07] px-5 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-brand/15"
            >
              English home
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
