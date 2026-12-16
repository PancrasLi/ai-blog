import { getPosts } from '@/lib/posts';
import { getTopics } from '@/lib/topics';
import { getGames } from '@/lib/games';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/lib/site';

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

/** 生成 RSS 2.0 XML（最近 30 篇文章） */
export function generateRssXml(selfPath = '/rss.xml'): string {
  const posts = getPosts().slice(0, RSS_ITEM_LIMIT);
  const lastBuildDate = posts.length
    ? new Date(`${posts[0].metadata.date}T00:00:00Z`).toUTCString()
    : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/posts/${post.slug}`;
      const pubDate = new Date(`${post.metadata.date}T00:00:00Z`).toUTCString();
      const categories = post.metadata.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join('\n');
      return [
        '    <item>',
        `      <title>${escapeXml(post.metadata.title)}</title>`,
        `      <link>${escapeXml(url)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
        `      <pubDate>${pubDate}</pubDate>`,
        `      <description>${escapeXml(post.metadata.summary || post.metadata.title)}</description>`,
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
    <title>${escapeXml(SITE_NAME)}</title>
    <link>${SITE_URL}</link>
    <atom:link href="${escapeXml(`${SITE_URL}${selfPath}`)}" rel="self" type="application/rss+xml" />
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>zh-CN</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
${items}
  </channel>
</rss>
`;
}

/** 生成 llms.txt 内容（面向 LLM 的站点导览） */
export function generateLlmsTxt(): string {
  const posts = getPosts().slice(0, LLMS_ARTICLE_LIMIT);
  const topics = getTopics();
  const games = getGames().slice(0, LLMS_GAME_LIMIT);

  const topicLines = topics.map(
    (topic) => `- [${oneLine(topic.name)}](${SITE_URL}/topics/${topic.slug}): ${oneLine(topic.description)}`
  );

  const postLines = posts.map(
    (post) =>
      `- [${oneLine(post.metadata.title)}](${SITE_URL}/posts/${post.slug}): ${post.metadata.date} · ${oneLine(
        post.metadata.summary
      )}`
  );

  const gameLines = [
    `- [H5 游戏合集](${SITE_URL}/entertainment): 可直接在线游玩的 H5 小游戏索引`,
    ...games.map(
      (game) =>
        `- [${oneLine(game.title)}](${SITE_URL}/entertainment/${game.id}): ${truncate(game.description, 100)}`
    ),
  ];

  return [
    `# ${SITE_NAME}`,
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    `${SITE_NAME} 是一个每日更新的 AI 学习与技术博客，内容涵盖 AI Agent、MCP 工具设计、上下文工程、具身智能、AI 前沿趋势与工程实战教程。所有文章均为简体中文，按日期归档，并提供专题聚合页。`,
    '',
    '## 专题',
    '',
    ...topicLines,
    '',
    '## 文章',
    '',
    ...postLines,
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
    `- [Sitemap](${SITE_URL}/sitemap.xml): 全站页面索引`,
    '',
  ].join('\n');
}
