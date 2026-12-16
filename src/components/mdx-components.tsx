import Link from 'next/link';
import { CodeBlock } from '@/components/code-block';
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
    h1: ({ children, ...props }: any) => (
      <h1 className="text-4xl font-bold mt-8 mb-6 text-foreground scroll-mt-24" {...props}>
        {children}
      </h1>
    ),
    h2: ({ children, ...props }: any) => (
      <h2
        id={headingId(children)}
        className="text-2xl sm:text-3xl font-bold mt-10 mb-4 text-foreground border-b border-border pb-3 scroll-mt-24"
        {...props}
      >
        {children}
      </h2>
    ),
    h3: ({ children, ...props }: any) => (
      <h3
        id={headingId(children)}
        className="text-xl sm:text-2xl font-bold mt-8 mb-3 text-foreground scroll-mt-24"
        {...props}
      >
        {children}
      </h3>
    ),
    h4: ({ children, ...props }: any) => (
      <h4 className="text-xl font-semibold mt-6 mb-2 text-foreground scroll-mt-24" {...props}>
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
      <p className="text-base leading-8 mb-6 text-foreground break-words" {...props}>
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
        'text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline break-words';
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
            className="bg-muted text-foreground rounded px-1.5 py-0.5 text-[0.9em] font-mono break-words"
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
      <ul className="list-disc pl-6 mb-6 space-y-2 text-foreground" {...props}>
        {children}
      </ul>
    ),
    ol: ({ children, ...props }: any) => (
      <ol className="list-decimal pl-6 mb-6 space-y-2 text-foreground" {...props}>
        {children}
      </ol>
    ),
    li: ({ children, ...props }: any) => (
      <li className="text-foreground leading-8 break-words [&>p]:mb-2" {...props}>
        {children}
      </li>
    ),

    blockquote: ({ children, ...props }: any) => (
      <blockquote
        className="border-l-4 border-foreground/30 pl-4 italic my-6 text-muted-foreground bg-muted/40 py-3 pr-4 rounded-r"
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
        className="max-w-full h-auto rounded-lg border border-border my-6 mx-auto"
        {...props}
      />
    ),
    figure: ({ children, ...props }: any) => (
      <figure className="my-6 max-w-full" {...props}>
        {children}
      </figure>
    ),
    figcaption: ({ children, ...props }: any) => (
      <figcaption className="text-sm text-muted-foreground text-center mt-2" {...props}>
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
      <mark className="bg-yellow-200 dark:bg-yellow-500/30 text-foreground px-0.5 rounded" {...props}>
        {children}
      </mark>
    ),
    del: ({ children, ...props }: any) => (
      <del className="line-through text-muted-foreground" {...props}>
        {children}
      </del>
    ),

    // 表格 - 横向滚动，移动端不溢出
    table: ({ children, ...props }: any) => (
      <div className="overflow-x-auto max-w-full mb-6 rounded-lg border border-border">
        <table className="w-full text-sm border-collapse" {...props}>
          {children}
        </table>
      </div>
    ),
    thead: ({ children, ...props }: any) => (
      <thead className="bg-muted border-b border-border" {...props}>
        {children}
      </thead>
    ),
    tbody: ({ children, ...props }: any) => (
      <tbody className="divide-y divide-border" {...props}>
        {children}
      </tbody>
    ),
    tr: ({ children, ...props }: any) => (
      <tr className="hover:bg-muted/50 transition-colors" {...props}>
        {children}
      </tr>
    ),
    th: ({ children, ...props }: any) => (
      <th className="border border-border px-4 py-3 text-left font-semibold text-foreground" {...props}>
        {children}
      </th>
    ),
    td: ({ children, ...props }: any) => (
      <td className="border border-border px-4 py-3 text-foreground align-top" {...props}>
        {children}
      </td>
    ),

    hr: (props: any) => <hr className="my-8 border-border" {...props} />,
  };
}
