'use client';

import { useState } from 'react';
import { Check, Link2, Share2 } from 'lucide-react';

export function ShareActions({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 忽略剪贴板错误
    }
  };

  const share = async () => {
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title, url: window.location.href });
      } else {
        await copyLink();
      }
    } catch {
      // 用户取消分享时忽略
    }
  };

  const btn =
    'inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/60 px-3 py-1.5 text-xs text-muted-foreground transition-all duration-200 hover:border-brand/40 hover:text-foreground hover:shadow-glow-sm';

  return (
    <div className="flex items-center gap-2">
      <button type="button" onClick={copyLink} className={btn} aria-label="复制文章链接">
        {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Link2 className="h-3.5 w-3.5" />}
        {copied ? '链接已复制' : '复制链接'}
      </button>
      <button type="button" onClick={share} className={`${btn} sm:hidden`} aria-label="分享文章">
        <Share2 className="h-3.5 w-3.5" />
        分享
      </button>
    </div>
  );
}
