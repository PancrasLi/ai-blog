import { getPosts } from '@/lib/posts';
import { getTopics } from '@/lib/topics';
import { getGames } from '@/lib/games';
import {
  getEnPosts,
  getEnTopics,
  hasEnTranslation,
  topicDescriptionEn,
  topicNameEn,
} from '@/lib/en-posts';
import {
  EN_SITE_DESCRIPTION,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site';

const RSS_ITEM_LIMIT = 30;
const LLMS_ARTICLE_LIMIT = 50;
const LLMS_GAME_LIMIT = 10;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function truncate(value: string, max: number): string {
  const text = oneLine(value);
  return text.length > max ? `${text.slice(0, max)}…` : text;
}

interface RssFeedItem {
  title: string;
  url: string;
  date: string;
  summary: string;
  tags: string[];
}

interface RssFeedOptions {
  title: string;
  link: string;
  description: string;
  language: string;
  selfPath: string;
  items: RssFeedItem[];
}

function generateRssFeed({ title, link, description, language, selfPath, items: feedItems }: RssFeedOptions): string {
  const items = feedItems.slice(0, RSS_ITEM_LIMIT);
  const lastBuildDate = items.length
    ? new Date(`${items[0].date}T00:00:00Z`).toUTCString()
    : new Date().toUTCString();

  const itemXml = items
    .map((item) => {
      const pubDate = new Date(`${item.date}T00:00:00Z`).toUTCString();
      const categories = item.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');
      return [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.url)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(item.summary || item.title)}</description>`,
        categories,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(link)}</link>
    <atom:link href="${escapeXml(`${SITE_URL}${selfPath}`)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(description)}</description>
    <language>${escapeXml(language)}</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${itemXml}
  </channel>
</rss>
`;
}

/** 生成中文 RSS 2.0 XML（最近 30 篇文章） */
export function generateRssXml(selfPath = '/rss.xml'): string {
  const items: RssFeedItem[] = getPosts().map((post) => ({
    title: post.metadata.title,
    url: `${SITE_URL}/posts/${post.slug}`,
    date: post.metadata.date,
    summary: post.metadata.summary,
    tags: post.metadata.tags,
  }));
  const hasEn = getEnPosts().length > 0;
  return generateRssFeed({
    title: SITE_NAME,
    link: SITE_URL,
    description: hasEn
      ? `${SITE_DESCRIPTION} English translations: ${SITE_URL}/en`
      : SITE_DESCRIPTION,
    language: 'zh-CN',
    selfPath,
    items,
  });
}

/** 生成英文 RSS 2.0 XML（/en/rss.xml） */
export function generateEnRssXml(selfPath = '/en/rss.xml'): string {
  const items: RssFeedItem[] = getEnPosts().map((post) => ({
    title: post.metadata.title,
    url: `${SITE_URL}/en/posts/${post.slug}`,
    date: post.metadata.date,
    summary: post.metadata.summary,
    tags: post.metadata.tags,
  }));
  return generateRssFeed({
    title: `${SITE_NAME} (English)`,
    link: `${SITE_URL}/en`,
    description: EN_SITE_DESCRIPTION,
    language: 'en',
    selfPath,
    items,
  });
}

/** 生成 llms.txt 内容（面向 LLM 的站点导览） */
export function generateLlmsTxt(): string {
  const posts = getPosts().slice(0, LLMS_ARTICLE_LIMIT);
  const topics = getTopics();
  const games = getGames().slice(0, LLMS_GAME_LIMIT);
  const enPosts = getEnPosts();
  const enTopics = getEnTopics();

  const topicLines = topics.map(
    (topic) => `- [${oneLine(topic.name)}](${SITE_URL}/topics/${topic.slug}): ${oneLine(topic.description)}`
  );

  const postLines = posts.map((post) => {
    const enSuffix = hasEnTranslation(post.slug)
      ? ` (English: ${SITE_URL}/en/posts/${post.slug})`
      : '';
    return `- [${oneLine(post.metadata.title)}](${SITE_URL}/posts/${post.slug}): ${post.metadata.date} · ${oneLine(
      post.metadata.summary
    )}${enSuffix}`;
  });

  const gameLines = [
    `- [H5 游戏合集](${SITE_URL}/entertainment): 可直接在线游玩的 H5 小游戏索引`,
    ...games.map(
      (game) =>
        `- [${oneLine(game.title)}](${SITE_URL}/entertainment/${game.id}): ${truncate(game.description, 100)}`
    ),
  ];

  const englishLines = [
    ...enPosts.map(
      (post) =>
        `- [${oneLine(post.metadata.title)}](${SITE_URL}/en/posts/${post.slug}): ${
          post.metadata.updated || post.metadata.date
        } · ${oneLine(post.metadata.summary)}`
    ),
    ...enTopics.map(
      (topic) =>
        `- [${oneLine(topicNameEn(topic))}](${SITE_URL}/en/topics/${topic.slug}): ${oneLine(
          topicDescriptionEn(topic)
        )}`
    ),
    `- [English home](${SITE_URL}/en): English translations of selected articles`,
  ];

  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `${SITE_NAME} 是一个每日更新的 AI 学习与技术博客，内容涵盖 AI Agent、MCP 工具设计、上下文工程、具身智能、AI 前沿趋势与工程实战教程。所有文章均为简体中文，按日期归档，并提供专题聚合页。English translations of selected articles are available under ${SITE_URL}/en.`,
    '',
    '## 专题',
    '',
    ...topicLines,
    '',
    '## 文章',
    '',
    ...postLines,
    '',
    '## English',
    '',
    ...englishLines,
    '',
    '## 游戏',
    '',
    ...gameLines,
    '',
    '## 其他',
    '',
    `- [关于本站](${SITE_URL}/about): 站点介绍与作者信息`,
    `- [全部标签](${SITE_URL}/tags): 按标签浏览文章`,
    `- [RSS 订阅](${SITE_URL}/rss.xml): 最近文章 RSS 2.0 订阅源`,
    `- [English RSS](${SITE_URL}/en/rss.xml): English articles RSS 2.0 feed`,
    `- [Sitemap](${SITE_URL}/sitemap.xml): 全站页面索引`,
    '',
  ].join('\n');
}
