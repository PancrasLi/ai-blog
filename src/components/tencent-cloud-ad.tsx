import { ArrowUpRight } from 'lucide-react';

const PROMO_URL = 'https://curl.qcloud.com/GY8iVWat';

const HIGHLIGHTS = ['轻量服务器', '对象存储', '智能体开发平台'];

interface TencentCloudAdProps {
  /** banner：较宽的横幅样式；inline：正文中部较紧凑的样式 */
  variant?: 'banner' | 'inline';
  /** 占满视口宽度：去掉圆角与左右边框，内部内容保持居中限宽 */
  fullWidth?: boolean;
  className?: string;
}

/**
 * 腾讯云国际站大促推广位（替代原 AdSense 广告位）
 */
export function TencentCloudAd({
  variant = 'banner',
  fullWidth = false,
  className = '',
}: TencentCloudAdProps) {
  const isInline = variant === 'inline';
  const pad = isInline
    ? 'gap-4 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6'
    : 'gap-5 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-7';

  return (
    <a
      href={PROMO_URL}
      target="_blank"
      rel="sponsored noopener noreferrer"
      aria-label="推广：腾讯云国际站全站云产品大促"
      className={[
        'group relative block overflow-hidden border border-sky-200/70',
        fullWidth ? 'rounded-none border-x-0 sm:rounded-none' : 'rounded-xl',
        'bg-gradient-to-br from-sky-50 via-white to-blue-50',
        'dark:border-sky-500/20 dark:from-sky-950/40 dark:via-card dark:to-blue-950/30',
        'transition-all duration-200 hover:border-sky-400/70 hover:shadow-md hover:shadow-sky-500/10',
        className,
      ].join(' ')}
    >
      {/* 装饰性光晕 */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/10"
      />

      <div className={['relative flex w-full flex-col', pad, fullWidth ? 'mx-auto max-w-6xl' : ''].join(' ')}>
      <div className="relative flex min-w-0 flex-1 items-start gap-4">
        <div
          aria-hidden="true"
          className={[
            'flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-sm',
            isInline ? 'h-10 w-10' : 'h-12 w-12',
          ].join(' ')}
        >
          <svg viewBox="0 0 24 24" fill="none" className={isInline ? 'h-5 w-5' : 'h-6 w-6'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17.5 19a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.6 8.6 4.2 4.2 0 0 0 7 19h10.5Z" />
          </svg>
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-[10px] font-medium tracking-wide text-sky-700 dark:text-sky-300">
              推广
            </span>
            <span className="text-xs text-muted-foreground">腾讯云国际站</span>
          </div>
          <h3 className={isInline ? 'text-base font-semibold text-foreground sm:text-lg' : 'text-lg font-semibold text-foreground sm:text-xl'}>
            全站云产品大促专区
          </h3>
          <p className="text-sm leading-relaxed text-muted-foreground">
            轻量服务器、对象存储、智能体开发平台等多款福利一站购齐
          </p>
          {!isInline && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {HIGHLIGHTS.map((item) => (
                <span
                  key={item}
                  className="rounded-md border border-border bg-background/60 px-2 py-0.5 text-xs text-muted-foreground"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="relative flex shrink-0 items-center">
        <span
          className={[
            'inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 font-medium text-white shadow-sm transition-transform duration-200 group-hover:translate-x-0.5',
            isInline ? 'px-4 py-2 text-sm' : 'px-5 py-2.5 text-sm',
          ].join(' ')}
        >
          查看活动
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </div>
      </div>
    </a>
  );
}
