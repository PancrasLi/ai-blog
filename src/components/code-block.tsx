'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板不可用时静默忽略
    }
  };

  return (
    <div className="group/code relative my-6 overflow-hidden rounded-xl border border-white/10 bg-[#0d1020] text-gray-100 shadow-lg shadow-black/20">
      <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          </div>
          <span className="text-xs font-mono text-gray-400">
            {language || 'text'}
          </span>
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? '已复制代码' : '复制代码'}
          className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-xs text-gray-400 transition-colors hover:border-white/20 hover:bg-white/10 hover:text-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1020] sm:h-8 sm:px-2"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span aria-live="polite">{copied ? '已复制' : '复制'}</span>
        </button>
      </div>
      <pre
        tabIndex={0}
        aria-label={`${language || 'text'} 代码块`}
        className="overflow-x-auto p-4 text-sm leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-cyan/70"
      >
        <code className={language ? `language-${language}` : undefined}>{code}</code>
      </pre>
    </div>
  );
}
