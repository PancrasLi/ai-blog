import Link from 'next/link';
import { CodeBlock } from '@/components/code-block';
import { GeminiAgentDemo } from '@/components/gemini-agent-demo';
import { CoworkDemo } from '@/components/claude-cowork-demo';
import { slugifyHeading } from '@/lib/toc';

function isExternalHref(href?: string): boolean {
  if (!href) return false;
  if (href.startsWith('#') || href.startsWith('/')) return false;
  if (href.startsWith('mailto:') || href.startsWith('tel:')) return false;
  try {
    const url = new URL(href);
    return url.hostname !== 'blog.inig.ai';
  } catch {
    return false;
  }
}

function extractText(node: unknown): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (node && typeof node === 'object' && 'props' in node) {
    return extractText((node as { props?: { children?: unknown } }).props?.children);
  }
  return '';
}

export function createMdxComponents() {
  // 与 extractHeadings 相同的去重策略，保证目录锚点与正文标题 id 一致
  const seen = new Map<string, number>();
  const headingId = (children: unknown) => {
    const base = slugifyHeading(extractText(children));
    const count = seen.get(base) || 0;
    seen.set(base, count + 1);
    return count === 0 ? base : `${base}-${count}`;
  };

  return {
    GeminiAgentDemo,
    CoworkDemo,
    h1: ({ children, ...props }: any) => (
      <h1 className="text-4xl font-bold mt-10 mb-6 text-foreground scroll-mt-24" {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }: any) => (
      <h2
        id={headingId(children)}
        className="text-2xl sm:text-3xl font-bold mt-12 mb-5 pb-3 text-foreground border-b border-border/70 scroll-mt-24 tracking-tight"
        {...props}
      >
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3
        id={headingId(children)}
        className="text-xl sm:text-2xl font-bold mt-9 mb-3 text-foreground scroll-mt-24 tracking-tight"
        {...props}
      >
        {children}
      </h3>
    ),
    h4: ({ children, ...props }: any) => (
      <h4 className="text-lg sm:text-xl font-semibold mt-7 mb-2 text-foreground scroll-mt-24" {...props}>
        {children}
      </h4>
    ),
    h5: ({ children, ...props }: any) => (
      <h5 className="text-lg font-semibold mt-5 mb-2 text-foreground" {...props}>
        {children}
      </h5>
    ),
    h6: ({ children, ...props }: any) => (
      <h6 className="text-base font-semibold mt-4 mb-2 text-foreground" {...props}>
        {children}
      </h6>
    ),

    p: ({ children, ...props }: any) => (
      <p className="text-base leading-8 mb-6 text-foreground/90 break-words" {...props}>
        {children}
      </p>
    ),
    strong: ({ children, ...props }: any) => (
      <strong className="font-bold text-foreground" {...props}>
        {children}
      </strong>
    ),
    em: ({ children, ...props }: any) => (
      <em className="italic text-foreground" {...props}>
        {children}
      </em>
    ),

    // 站外链接新标签打开，站内链接不新开标签
    a: ({ href = '', children, ...props }: any) => {
      const className =
        'text-brand font-medium underline decoration-brand/30 underline-offset-4 hover:decoration-brand break-words transition-colors';
      if (isExternalHref(href)) {
        return (
          <a
            href={href}
            className={className}
            target="_blank"
            rel="noopener noreferrer"
            {...props}
          >
            {children}
          </a>
        );
      }
      if (href.startsWith('/')) {
        return (
          <Link href={href} className={className} {...props}>
            {children}
          </Link>
        );
      }
      return (
        <a href={href} className={className} {...props}>
          {children}
        </a>
      );
    },

    // 行内代码（代码块由 pre 接管渲染为 CodeBlock）
    code: ({ children, className, ...props }: any) => {
      const isInline =
        typeof children === 'string'
          ? !children.includes('\n')
          : !className || !String(className).includes('language-');
      if (isInline) {
        return (
          <code
            className="rounded-md border border-brand/15 bg-brand/[0.08] px-1.5 py-0.5 text-[0.88em] font-mono text-brand break-words"
            {...props}
          >
            {children}
          </code>
        );
      }
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
    pre: ({ children }: any) => {
      const child = Array.isArray(children) ? children[0] : children;
      const childProps = child?.props || {};
      const className: string = childProps.className || '';
      const match = /language-([\w+-]+)/.exec(className);
      const code = extractText(childProps.children ?? child).replace(/\n$/, '');
      return <CodeBlock code={code} language={match?.[1]} />;
    },

    ul: ({ children, ...props }: any) => (
      <ul className="mb-6 list-disc space-y-2 pl-6 text-foreground marker:text-brand" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: any) => (
      <ol className="mb-6 list-decimal space-y-2 pl-6 text-foreground marker:text-brand" {...props}>
        {children}
      </ol>
    ),
    li: ({ children, ...props }: any) => (
      <li className="text-foreground/90 leading-8 break-words [&>p]:mb-2" {...props}>
        {children}
      </li>
    ),

    blockquote: ({ children, ...props }: any) => (
      <blockquote
        className="relative my-6 overflow-hidden rounded-r-xl border-l-4 border-brand bg-gradient-to-r from-brand/[0.08] to-transparent py-3 pl-5 pr-4 text-muted-foreground"
        {...props}
      >
        {children}
      </blockquote>
    ),

    // 图片 / figure
    img: ({ alt = '', ...props }: any) => (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={props.src}
        alt={alt}
        loading="lazy"
        className="my-6 mx-auto h-auto max-w-full rounded-xl border border-border shadow-lg shadow-black/5"
        {...props}
      />
    ),
    figure: ({ children, ...props }: any) => (
      <figure className="my-6 max-w-full" {...props}>
        {children}
      </figure>
    ),
    figcaption: ({ children, ...props }: any) => (
      <figcaption className="mt-2 text-center text-sm text-muted-foreground" {...props}>
        {children}
      </figcaption>
    ),
    kbd: ({ children, ...props }: any) => (
      <kbd
        className="inline-block rounded border border-border bg-muted px-1.5 py-0.5 text-xs font-mono text-foreground shadow-sm"
        {...props}
      >
        {children}
      </kbd>
    ),
    mark: ({ children, ...props }: any) => (
      <mark className="rounded bg-yellow-200 px-0.5 text-foreground dark:bg-yellow-500/30" {...props}>
        {children}
      </mark>
    ),
    del: ({ children, ...props }: any) => (
      <del className="text-muted-foreground line-through" {...props}>
        {children}
      </del>
    ),

    // 表格 - 横向滚动，移动端不溢出
    table: ({ children, ...props }: any) => (
      <div className="mb-6 max-w-full overflow-x-auto rounded-xl border border-border">
        <table className="w-full border-collapse text-sm" {...props}>
          {children}
        </table>
      </div>
    ),
    thead: ({ children, ...props }: any) => (
      <thead className="bg-muted/70" {...props}>
        {children}
      </thead>
    ),
    tbody: ({ children, ...props }: any) => (
      <tbody className="divide-y divide-border/70" {...props}>
        {children}
      </tbody>
    ),
    tr: ({ children, ...props }: any) => (
      <tr className="transition-colors hover:bg-muted/40" {...props}>
        {children}
      </tr>
    ),
    th: ({ children, ...props }: any) => (
      <th className="whitespace-nowrap px-4 py-3 text-left font-semibold text-foreground" {...props}>
        {children}
      </th>
    ),
    td: ({ children, ...props }: any) => (
      <td className="px-4 py-3 align-top text-foreground/90" {...props}>
        {children}
      </td>
    ),

    hr: (props: any) => (
      <hr
        className="my-10 h-px border-0 bg-gradient-to-r from-transparent via-border to-transparent"
        {...props}
      />
    ),
  };
}
