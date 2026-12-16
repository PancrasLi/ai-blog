import { cn } from '@/lib/utils';

/**
 * inig.ai 猫耳字标（黑白字标 + 蓝色圆点），自动适配明暗主题。
 * 浅色主题使用黑色字标，深色主题使用白色字标，圆点保持品牌蓝。
 */
export function InigLogo({
  className = 'h-7',
  decorative = false,
}: {
  className?: string;
  decorative?: boolean;
}) {
  const alt = decorative ? '' : 'inig.ai';
  return (
    <span className={cn('inline-flex items-center', className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/inig-logo-light.png"
        alt={alt}
        width={490}
        height={240}
        className="h-full w-auto dark:hidden"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/brand/inig-logo-dark.png"
        alt={alt}
        width={490}
        height={240}
        className="hidden h-full w-auto dark:block"
      />
    </span>
  );
}
