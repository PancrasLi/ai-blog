import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import {
  getPostBySlug,
  normalizeFaq,
  normalizeHowto,
  normalizeTldr,
  resolveOptionalDate,
  resolvePostDate,
  type FAQItem,
  type HowToStep,
} from '@/lib/posts';
import { getTopics, getTopicsForPost, type Topic } from '@/lib/topics';

export interface EnPostMetadata {
  title: string;
  date: string;
  tags: string[];
  summary: string;
  lang: 'en';
  /** 对应中文原文路径，默认 /posts/{slug} */
  original: string;
  updated?: string;
  tldr?: string | string[];
  faq?: FAQItem[];
  howto?: HowToStep[];
  type?: string;
}

export interface EnPost {
  slug: string;
  content: string;
  metadata: EnPostMetadata;
  updatedAt: number;
}

const enPostsDirectory = path.join(process.cwd(), 'content', 'en', 'posts');

let enPostsCache: EnPost[] | null = null;

/** 读取英文文章目录；目录不存在或为空时返回空数组 */
function loadEnPosts(): EnPost[] {
  if (enPostsCache) return enPostsCache;

  try {
    if (!fs.existsSync(enPostsDirectory)) {
      enPostsCache = [];
      return enPostsCache;
    }

    const files = fs.readdirSync(enPostsDirectory);

    const posts = files
      .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
      .map((file): EnPost | null => {
        try {
          const slug = file.replace(/\.mdx?$/, '');
          const filePath = path.join(enPostsDirectory, file);
          const fileContent = fs.readFileSync(filePath, 'utf-8');
          const updatedAt = fs.statSync(filePath).mtimeMs;
          const { data, content } = matter(fileContent);

          const updated = resolveOptionalDate(data.updated);
          const tldr = normalizeTldr(data.tldr);
          const faq = normalizeFaq(data.faq);
          const howto = normalizeHowto(data.howto);
          const type =
            typeof data.type === 'string' && data.type.trim() ? data.type.trim() : 'article';
          const rawOriginal =
            typeof data.original === 'string' && data.original.trim()
              ? data.original.trim()
              : typeof data.sourceSlug === 'string' && data.sourceSlug.trim()
                ? `/posts/${data.sourceSlug.trim()}`
                : `/posts/${slug}`;
          const original = rawOriginal.startsWith('/') ? rawOriginal : `/${rawOriginal}`;

          return {
            slug,
            content,
            updatedAt,
            metadata: {
              title: data.title || slug,
              date: resolvePostDate(data.date, slug, updatedAt),
              tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
              summary: data.summary || '',
              lang: 'en',
              original,
              ...(updated ? { updated } : {}),
              ...(tldr ? { tldr } : {}),
              ...(faq ? { faq } : {}),
              ...(howto ? { howto } : {}),
              type,
            },
          };
        } catch (err) {
          console.error('[en-posts] Error processing file:', file, err);
          return null;
        }
      })
      .filter((post): post is EnPost => post !== null)
      .sort((a, b) => {
        const diff =
          new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime();
        if (diff !== 0) return diff;
        const updated = (b.updatedAt ?? 0) - (a.updatedAt ?? 0);
        if (updated !== 0) return updated;
        return b.slug.localeCompare(a.slug);
      });

    enPostsCache = posts;
    return enPostsCache;
  } catch (error) {
    console.error('[en-posts] Error reading posts:', error);
    enPostsCache = [];
    return enPostsCache;
  }
}

/** 英文标签 / 关键词补充匹配（用于没有中文原文或英文标签与中文不同时兜底） */
const EN_TOPIC_ALIASES: Record<string, { tags: string[]; keywords: string[] }> = {
  'ai-agents': {
    tags: ['AI Agent', 'AI Agents', 'Agent', 'Agents', 'Agentic AI', 'Autonomous Agents', 'Multi-Agent'],
    keywords: ['ai agent', 'agentic', 'multi-agent', 'autonomous agent'],
  },
  'mcp-tools': {
    tags: ['MCP', 'Tool Design', 'Function Calling', 'Tool Use', 'Tools'],
    keywords: ['mcp', 'tool design', 'function calling'],
  },
  'context-engineering': {
    tags: ['Context Engineering', 'Context Management', 'Long-term Memory', 'Memory', 'Workflow', 'Workflows'],
    keywords: ['context engineering', 'context management', 'long-term memory', 'long context'],
  },
  'embodied-ai': {
    tags: ['Embodied AI', 'Embodied Intelligence', 'Physical AI', 'Robotics', 'Robots'],
    keywords: ['embodied', 'physical ai', 'robotics'],
  },
  'ai-frontier': {
    tags: ['AI Trends', 'Frontier AI', 'Frontier Technology', 'AGI', 'Future Trends', 'GPT-6'],
    keywords: ['ai trend', 'frontier', 'agi', 'future of ai'],
  },
  tutorials: {
    tags: ['Tutorial', 'Tutorials', 'Engineering Practice', 'AI Tools', 'Best Practices', 'Guide', 'How-to'],
    keywords: ['tutorial', 'guide', 'step-by-step', 'how to', 'hands-on', 'practical'],
  },
};

function normalizeTag(value: string): string {
  return value.trim().toLowerCase();
}

function enPostMatchesTopic(post: EnPost, topic: Topic): boolean {
  // 1) 通过 original 找到中文原文，复用中文专题匹配逻辑
  const originalSlug = post.metadata.original.replace(/^\/posts\//, '').split(/[?#]/)[0];
  const zhPost = getPostBySlug(originalSlug) || getPostBySlug(post.slug);
  if (zhPost && getTopicsForPost(zhPost).some((item) => item.slug === topic.slug)) {
    return true;
  }

  // 2) 按英文标签精确匹配
  const alias = EN_TOPIC_ALIASES[topic.slug];
  if (!alias) return false;
  const tags = post.metadata.tags.map(normalizeTag);
  const aliasTags = alias.tags.map(normalizeTag);
  if (tags.some((tag) => aliasTags.includes(tag))) return true;

  // 3) 按英文标题 / 摘要 / 标签模糊匹配
  const haystack = normalizeTag(
    [post.metadata.title, post.metadata.summary, ...post.metadata.tags].join(' ')
  );
  return alias.keywords.some((keyword) => haystack.includes(normalizeTag(keyword)));
}

export function getEnPosts(): EnPost[] {
  return [...loadEnPosts()];
}

export function getEnPostBySlug(slug: string): EnPost | null {
  return loadEnPosts().find((post) => post.slug === slug) || null;
}

export function getEnSlugs(): string[] {
  return loadEnPosts().map((post) => post.slug);
}

export function hasEnTranslation(slug: string): boolean {
  return loadEnPosts().some((post) => post.slug === slug);
}

/** 文章所属专题（英文） */
export function getEnTopicsForPost(post: EnPost): Topic[] {
  return getTopics().filter((topic) => enPostMatchesTopic(post, topic));
}

/** 某专题下的英文文章，按日期降序 */
export function getEnPostsByTopic(topicSlug: string): EnPost[] {
  return loadEnPosts().filter((post) =>
    getEnTopicsForPost(post).some((topic) => topic.slug === topicSlug)
  );
}

/** 至少有一篇英文文章的专题（保持 getTopics 顺序） */
export function getEnTopics(): Topic[] {
  return getTopics().filter((topic) => getEnPostsByTopic(topic.slug).length > 0);
}

/** 英文文章的相关文章：同专题其他英文文章，按日期降序，最多 limit 篇 */
export function getRelatedEnPosts(post: EnPost, limit = 4): EnPost[] {
  const topicSlugs = new Set(getEnTopicsForPost(post).map((topic) => topic.slug));
  if (topicSlugs.size === 0) return [];
  const seen = new Set<string>([post.slug]);
  const related: EnPost[] = [];
  for (const candidate of loadEnPosts()) {
    if (seen.has(candidate.slug)) continue;
    if (!getEnTopicsForPost(candidate).some((topic) => topicSlugs.has(topic.slug))) continue;
    seen.add(candidate.slug);
    related.push(candidate);
  }
  return related
    .sort((a, b) => new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime())
    .slice(0, limit);
}

export function topicNameEn(topic: Topic): string {
  return topic.nameEn || topic.name;
}

export function topicDescriptionEn(topic: Topic): string {
  return topic.descriptionEn || topic.description;
}

export function topicIntroEn(topic: Topic): string {
  return topic.introEn || topic.descriptionEn || topic.description;
}
