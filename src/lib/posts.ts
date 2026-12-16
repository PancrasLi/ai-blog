import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface FAQItem {
  q: string;
  a: string;
}

export interface HowToStep {
  name: string;
  text: string;
}

export interface PostMetadata {
  title: string;
  date: string;
  tags: string[];
  summary: string;
  slug?: string;
  /** 最后更新日期（YYYY-MM-DD），可选 */
  updated?: string;
  /** TL;DR 直接回答块：短句列表或单段文本，可选 */
  tldr?: string | string[];
  /** 常见问题，可选 */
  faq?: FAQItem[];
  /** HowTo 步骤，可选 */
  howto?: HowToStep[];
  /** 文章类型，默认 article */
  type?: string;
}

export interface Post {
  slug: string;
  content: string;
  metadata: PostMetadata;
  /** 文件最后修改时间（毫秒），仅作同日文章的排序次级依据 */
  updatedAt: number;
}

export const POSTS_PER_PAGE = 12;

// 使用项目根目录的相对路径
const postsDirectory = path.join(process.cwd(), 'content', 'posts');

// 构建期/运行期模块级缓存，避免每次调用都重扫目录
let postsCache: Post[] | null = null;

/** 解析文章日期：优先 frontmatter 的 date，缺失时依次回退到文件名日期、文件修改时间 */
export function resolvePostDate(rawDate: unknown, slug: string, mtimeMs: number): string {
  if (rawDate) {
    const parsed = new Date(rawDate as string | number | Date);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
  }
  const fromSlug = slug.match(/^(\d{4}-\d{2}-\d{2})/);
  if (fromSlug) return fromSlug[1];
  const fromMtime = new Date(mtimeMs);
  if (!Number.isNaN(fromMtime.getTime())) {
    return fromMtime.toISOString().split('T')[0];
  }
  return '1970-01-01';
}

/** 解析可选日期字段为 YYYY-MM-DD，无法解析时返回 undefined */
export function resolveOptionalDate(raw: unknown): string | undefined {
  if (!raw) return undefined;
  if (raw instanceof Date) {
    return Number.isNaN(raw.getTime()) ? undefined : raw.toISOString().split('T')[0];
  }
  if (typeof raw === 'string' || typeof raw === 'number') {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0];
    }
    const match = String(raw).trim().match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : undefined;
  }
  return undefined;
}

/** 规范化 tldr：支持字符串或字符串数组，过滤空值 */
export function normalizeTldr(raw: unknown): string | string[] | undefined {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    return trimmed || undefined;
  }
  if (Array.isArray(raw)) {
    const items = raw
      .map((item) => (typeof item === 'string' ? item.trim() : String(item ?? '').trim()))
      .filter(Boolean);
    return items.length > 0 ? items : undefined;
  }
  return undefined;
}

/** 规范化 faq：支持 {q,a}（兼容 question/answer），过滤不完整项 */
export function normalizeFaq(raw: unknown): FAQItem[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const q = typeof rec.q === 'string' ? rec.q : typeof rec.question === 'string' ? rec.question : '';
      const a = typeof rec.a === 'string' ? rec.a : typeof rec.answer === 'string' ? rec.answer : '';
      if (!q.trim() || !a.trim()) return null;
      return { q: q.trim(), a: a.trim() };
    })
    .filter((item): item is FAQItem => item !== null);
  return items.length > 0 ? items : undefined;
}

/** 规范化 howto：支持 {name,text}，过滤不完整项 */
export function normalizeHowto(raw: unknown): HowToStep[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const items = raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rec = item as Record<string, unknown>;
      const name = typeof rec.name === 'string' ? rec.name.trim() : '';
      const text = typeof rec.text === 'string' ? rec.text.trim() : '';
      if (!name || !text) return null;
      return { name, text };
    })
    .filter((item): item is HowToStep => item !== null);
  return items.length > 0 ? items : undefined;
}

function loadPosts(): Post[] {
  if (postsCache) return postsCache;

  try {
    if (!fs.existsSync(postsDirectory)) {
      console.error('[posts] Directory does not exist:', postsDirectory);
      postsCache = [];
      return postsCache;
    }

    const files = fs.readdirSync(postsDirectory);

    const posts = files
      .filter((file) => file.endsWith('.mdx'))
      .map((file): Post | null => {
        try {
          const slug = file.replace(/\.mdx?$/, '');
          const filePath = path.join(postsDirectory, file);
          const fileContent = fs.readFileSync(filePath, 'utf-8');
          const updatedAt = fs.statSync(filePath).mtimeMs;
          const { data, content } = matter(fileContent);

          const updated = resolveOptionalDate(data.updated);
          const tldr = normalizeTldr(data.tldr);
          const faq = normalizeFaq(data.faq);
          const howto = normalizeHowto(data.howto);
          const type = typeof data.type === 'string' && data.type.trim() ? data.type.trim() : 'article';

          return {
            slug,
            content,
            updatedAt,
            metadata: {
              title: data.title || slug,
              date: resolvePostDate(data.date, slug, updatedAt),
              tags: Array.isArray(data.tags) ? data.tags : [],
              summary: data.summary || '',
              ...(updated ? { updated } : {}),
              ...(tldr ? { tldr } : {}),
              ...(faq ? { faq } : {}),
              ...(howto ? { howto } : {}),
              type,
            },
          };
        } catch (err) {
          console.error('[posts] Error processing file:', file, err);
          return null;
        }
      })
      .filter((post): post is Post => post !== null)
      // 按日期降序（最新在前）；同一天的文章按文件更新时间降序，再按 slug 兜底
      .sort((a, b) => {
        const diff =
          new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime();
        if (diff !== 0) return diff;
        const updated = (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
        if (updated !== 0) return updated;
        return b.slug.localeCompare(a.slug);
      });

    console.log(`[posts] Loaded ${posts.length} posts`);
    postsCache = posts;
    return postsCache;
  } catch (error) {
    console.error('[posts] Error reading posts:', error);
    postsCache = [];
    return postsCache;
  }
}

/** 返回按日期降序排列的全部文章（浅拷贝，避免调用方 sort 污染缓存） */
export function getPosts(): Post[] {
  return [...loadPosts()];
}

export function getPostBySlug(slug: string): Post | null {
  return loadPosts().find((post) => post.slug === slug) || null;
}

export function getSlugs(): string[] {
  return loadPosts().map((post) => post.slug);
}

export function getTotalPages(): number {
  return Math.max(1, Math.ceil(loadPosts().length / POSTS_PER_PAGE));
}

export function getPaginatedPosts(page: number) {
  const allPosts = loadPosts();
  const totalPages = Math.max(1, Math.ceil(allPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * POSTS_PER_PAGE;
  return {
    posts: allPosts.slice(start, start + POSTS_PER_PAGE),
    totalPosts: allPosts.length,
    totalPages,
    currentPage: safePage,
  };
}

/** 当前文章的相邻文章：prev 为更新的一篇，next 为更旧的一篇 */
export function getAdjacentPosts(slug: string): {
  prev: Post | null;
  next: Post | null;
} {
  const posts = loadPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? posts[index - 1] : null,
    next: index < posts.length - 1 ? posts[index + 1] : null,
  };
}

export function getAllTags(): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const post of loadPosts()) {
    for (const tag of post.metadata.tags) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'zh-CN'));
}

export function getPostsByTag(tag: string): Post[] {
  return loadPosts().filter((post) => post.metadata.tags.includes(tag));
}

/** 粗略估算字数与阅读时长（中文字符 + 英文/数字单词） */
export function getReadingStats(content: string): {
  words: number;
  minutes: number;
} {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, ' ');

  const cjk = (plain.match(/[一-鿿]/g) || []).length;
  const latinWords = (
    plain.replace(/[一-鿿]/g, ' ').match(/[A-Za-z0-9_]+/g) || []
  ).length;

  const words = cjk + latinWords;
  const minutes = Math.max(1, Math.round(cjk / 300 + latinWords / 200));
  return { words, minutes };
}
