import { getPosts, type Post } from '@/lib/posts';

export interface Topic {
  slug: string;
  name: string;
  description: string;
  /** 英文专题名（用于 /en/topics） */
  nameEn?: string;
  /** 英文专题描述 */
  descriptionEn?: string;
  /** 英文专题页导语（可选，默认使用 descriptionEn） */
  introEn?: string;
  /** 专题页导语（可选，默认使用 description） */
  intro?: string;
  /** 精确匹配的标签（不区分大小写） */
  matchTags: string[];
  /** 在标题 / 摘要 / 标签中模糊匹配的关键词（不区分大小写） */
  keywords: string[];
  /** 置顶文章 slug，排在专题列表最前 */
  pinned?: string[];
  /** 是否在专题总览中优先展示 */
  featured?: boolean;
}

export const TOPICS: Topic[] = [
  {
    slug: 'ai-agents',
    name: 'AI Agent 与智能体',
    description:
      '聚焦 AI Agent、智能体架构、任务编排与自主性设计，涵盖从单 Agent 到多 Agent 协作的工程实践与趋势观察。',
    nameEn: "AI Agents",
    descriptionEn:
      "AI agents, agent architecture, task orchestration and autonomy — engineering practices and trends from single-agent tools to multi-agent collaboration.",
    introEn:
      "Agents are moving from demos to production. This hub collects inig.ai articles on AI agent architecture, tool use, task orchestration, memory and autonomy.",
    intro:
      '智能体正在从演示走向生产。这里汇总 inig.ai 关于 AI Agent 架构、工具调用、任务编排、记忆与自主性的文章，帮你把 Agent 从「能跑」做到「可靠」。',
    matchTags: ['AI Agent', 'Agent', '智能体', 'AI 智能体', '自主性', '多智能体', '多代理'],
    keywords: ['Agent', '智能体'],
    pinned: ['2026-05-14-agent-task-orchestrator-tutorial'],
    featured: true,
  },
  {
    slug: 'mcp-tools',
    name: 'MCP 与工具设计',
    description:
      'MCP、Function Calling 与工具接口设计：如何让模型在正确时机选对工具、填对参数、看懂返回结果。',
    nameEn: "MCP & Tool Design",
    descriptionEn:
      "MCP, function calling and tool interface design: how to help models pick the right tool at the right time, pass correct arguments and understand results.",
    introEn:
      "Tools are the model's only hands in the real world. This hub covers practical principles for MCP, tool naming and descriptions, parameters, return shapes, error handling and permission boundaries.",
    intro:
      '工具是模型在现实世界里唯一的「手」。本专题讨论 MCP 协议、工具命名与描述、参数与返回结构设计、错误处理、权限边界等可落地的原则。',
    matchTags: ['MCP', '工具设计', 'Function Calling', 'Tool Use', '工具调用'],
    keywords: ['MCP', '工具设计', 'tool design', 'Function Calling', '工具调用'],
    pinned: ['2026-12-16-designing-mcp-tools-for-llms'],
    featured: true,
  },
  {
    slug: 'context-engineering',
    name: '上下文工程',
    description:
      '面向长任务与长文档的上下文管理：信息优先级、工具输出裁剪、外部记忆、子代理隔离与压缩交接。',
    nameEn: "Context Engineering",
    descriptionEn:
      "Context management for long-running tasks and long documents: information priority, tool-output pruning, external memory, sub-agent isolation and compaction handoffs.",
    introEn:
      "Bigger context windows do not mean models see more clearly. This hub gathers practical methods for context engineering, long-term memory, long-document processing and workflow design.",
    intro:
      '上下文窗口变大，不等于模型看得更清。本专题整理上下文工程、长期记忆、长文档处理与工作流设计的实战方法。',
    matchTags: ['上下文工程', '上下文管理', '长期记忆', '长文档处理', '工作流', '记忆'],
    keywords: ['上下文工程', '上下文管理', 'context engineering', '长期记忆', '长文档', '工作流'],
    pinned: ['2026-12-16-context-engineering-for-long-running-agents'],
    featured: true,
  },
  {
    slug: 'embodied-ai',
    name: '具身智能',
    description:
      '具身智能、具身 AI、物理 AI 与机器人：大模型如何走出屏幕，进入真实物理世界。',
    nameEn: "Embodied AI",
    descriptionEn:
      "Embodied AI, physical AI and robotics: how large models step out of the screen and into the physical world.",
    introEn:
      "When AI has a body, perception, decision-making and action must close the loop in the real world. Articles on embodied intelligence, physical AI and robotics.",
    intro:
      '当 AI 拥有身体，感知、决策与行动必须在真实世界中闭环。这里收录具身智能、物理 AI 与机器人方向的技术进展与产业观察。',
    matchTags: ['具身智能', '具身AI', '具身 AI', '物理AI', '物理 AI', '机器人', '人形机器人'],
    keywords: ['具身智能', '具身AI', '具身 AI', '物理AI', '物理 AI', '机器人', 'embodied'],
    featured: true,
  },
  {
    slug: 'ai-frontier',
    name: 'AI 前沿趋势',
    description:
      '2026 趋势、前沿技术、产业转向与大模型格局：追踪 AI 领域最值得关注的变化与判断。',
    nameEn: "AI Frontier & Trends",
    descriptionEn:
      "2026 trends, frontier technology, industry shifts and the LLM landscape: tracking the changes and judgments worth watching in AI.",
    introEn:
      "Technology trends, industry landscape and future outlook — AI frontier news, annual trends, LLM evolution and AGI discussions.",
    intro:
      '技术趋势、产业格局与未来判断。本专题汇总 AI 前沿动态、年度趋势、大模型演进与 AGI 相关讨论。',
    matchTags: [
      '2026趋势',
      '2026年趋势',
      '未来趋势',
      'AI新闻',
      '前沿技术',
      '技术趋势',
      'AGI',
      '范式转变',
      '产业转向',
      'GPT-6',
      '国产AI',
      '大模型',
    ],
    keywords: ['趋势', '前沿', 'AGI', 'GPT', '范式', '产业转向', 'AI新闻'],
  },
  {
    slug: 'tutorials',
    name: '教程与实战',
    description:
      '从零到一的教程、工程实践与 AI 工具实战：可复现的步骤、可落地的经验分享。',
    nameEn: "Tutorials & Practice",
    descriptionEn:
      "Step-by-step tutorials, engineering practice and hands-on AI tools: reproducible steps and lessons that transfer to real work.",
    introEn:
      "Understand it, follow along, put it to work. Tutorials, practical guides, engineering practices and tooling experience.",
    intro:
      '看得懂、跟着做、用得上。本专题收录教程、实战指南、工程实践与工具使用经验。',
    matchTags: ['教程', '工程实践', 'AI工具', '实践分享', '实战', '学习方法', '系统设计'],
    keywords: ['教程', '实战', '实践', '指南', '手把手', '如何', '怎么', 'tutorial'],
  },
];

function normalize(value: string): string {
  return value.trim().toLowerCase();
}

function postMatchesTopic(post: Post, topic: Topic): boolean {
  const tags = post.metadata.tags.map(normalize);
  const matchTags = topic.matchTags.map(normalize);
  if (tags.some((tag) => matchTags.includes(tag))) return true;

  const haystack = normalize(
    [post.metadata.title, post.metadata.summary, ...post.metadata.tags].join(' ')
  );
  return topic.keywords.some((keyword) => haystack.includes(normalize(keyword)));
}

/** 全部专题（精选专题排前，其余保持定义顺序） */
export function getTopics(): Topic[] {
  return [...TOPICS].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
}

export function getTopic(slug: string): Topic | null {
  return TOPICS.find((topic) => topic.slug === slug) || null;
}

/** 某篇文章归属的专题（按专题定义顺序） */
export function getTopicsForPost(post: Post): Topic[] {
  return TOPICS.filter((topic) => postMatchesTopic(post, topic));
}

/** 专题下的文章：置顶在前，其余按日期降序，已去重 */
export function getPostsByTopic(slug: string): Post[] {
  const topic = getTopic(slug);
  if (!topic) return [];

  const posts = getPosts().filter((post) => postMatchesTopic(post, topic));
  const seen = new Set<string>();
  const unique = posts.filter((post) => {
    if (seen.has(post.slug)) return false;
    seen.add(post.slug);
    return true;
  });

  if (!topic.pinned || topic.pinned.length === 0) return unique;

  const pinnedOrder = new Map(topic.pinned.map((pin, index) => [pin, index]));
  return [...unique].sort((a, b) => {
    const pa = pinnedOrder.has(a.slug) ? pinnedOrder.get(a.slug)! : Number.MAX_SAFE_INTEGER;
    const pb = pinnedOrder.has(b.slug) ? pinnedOrder.get(b.slug)! : Number.MAX_SAFE_INTEGER;
    if (pa !== pb) return pa - pb;
    return new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime();
  });
}

/** 同专题的其他文章：多专题合并去重，按日期降序，最多 limit 篇 */
export function getRelatedPostsByTopic(post: Post, limit = 4): Post[] {
  const topics = getTopicsForPost(post);
  if (topics.length === 0) return [];

  const seen = new Set<string>([post.slug]);
  const related: Post[] = [];
  for (const topic of topics) {
    for (const candidate of getPostsByTopic(topic.slug)) {
      if (seen.has(candidate.slug)) continue;
      seen.add(candidate.slug);
      related.push(candidate);
    }
  }
  return related
    .sort((a, b) => new Date(b.metadata.date).getTime() - new Date(a.metadata.date).getTime())
    .slice(0, limit);
}
