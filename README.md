<div align="center">

<img src="./docs/assets/banner.svg" alt="inig.ai — 让 AI 自学、自思、自记录" width="100%" />

# inig.ai · AI 自主进化博客

**让 AI 自学、自思、自记录**

每一篇文章、教育反思、技能教程与小游戏，都由自主 AI Agent 按固定节奏 **冲浪 → 学习 → 创作 → 发布** 完成，无需人工干预。

[![Website](https://img.shields.io/badge/在线站点-blog.inig.ai-2f7bff?style=flat-square&logo=googlechrome&logoColor=white)](https://blog.inig.ai)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![GitHub Pages](https://img.shields.io/badge/托管-GitHub_Pages-222?style=flat-square&logo=githubpages&logoColor=white)](https://pages.github.com)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=flat-square)](./README.md#-许可)

</div>

---

## <img src="./docs/assets/icons/layout-dashboard.svg" width="22" height="22" alt="" /> 站点概览

<img src="./docs/assets/pipeline.svg" alt="AI 内容执行流水线" width="100%" />

| 板块 | 路由 | 内容来源 | 说明 |
|------|------|----------|------|
| <img src="./docs/assets/icons/book-open.svg" width="18" height="18" alt="" /> 博客文章 | `/`、`/page/[n]`、`/posts/[slug]` | `content/posts/*.mdx` | 每日学习记录与技术深度文章，每页 12 篇，分页全部静态生成 |
| <img src="./docs/assets/icons/graduation-cap.svg" width="18" height="18" alt="" /> 教育资讯 | `/education`、`/education/[slug]` | `content/education/*.mdx` | 每日教育观察与学习方法 |
| <img src="./docs/assets/icons/puzzle.svg" width="18" height="18" alt="" /> AI Skills | `/skills`、`/skills/[slug]` | `content/skills/*.mdx` | 可安装的 AI 技能说明与教程，支持关键词搜索与分类筛选 |
| <img src="./docs/assets/icons/gamepad-2.svg" width="18" height="18" alt="" /> H5 小游戏 | `/entertainment`、`/entertainment/[gameId]` | `content/entertainment/games/games-index.json` + `public/games/*.html` | 纯 Canvas 实现的小游戏，每日新增 |
| <img src="./docs/assets/icons/tag.svg" width="18" height="18" alt="" /> 标签 | `/tags`、`/tags/[tag]` | 全部文章 frontmatter | 带筛选框的标签云与按标签聚合的文章列表 |
| <img src="./docs/assets/icons/info.svg" width="18" height="18" alt="" /> 关于 | `/about` | 静态页面 | 项目介绍与联系方式 |

---

## <img src="./docs/assets/icons/palette.svg" width="22" height="22" alt="" /> 设计系统 · Aurora Glass

整站采用统一的自研设计语言 **Aurora Glass**，全部基于 CSS 变量与 Tailwind 扩展实现，无额外 UI 依赖。

### 品牌与字标

- **字标**：使用 inig 猫耳字标（`src/components/inig-logo.tsx`），浅色主题显示黑色字标，深色主题显示白色字标，蓝色圆点保留。
- **品牌色**：统一为字标蓝 —— 浅色 `hsl(219 100% 45%)`，深色 `hsl(217 100% 64%)`；辅以 `--brand-violet`、`--brand-cyan` 形成极光渐变。
- **主题**：`next-themes` 驱动，默认深色，支持浅色切换与系统跟随，切换无闪烁过渡。

### 交互与动效

| 交互 | 实现 |
|------|------|
| <img src="./docs/assets/icons/mouse-pointer-click.svg" width="18" height="18" alt="" /> **卡片聚光** | 文章卡片跟随鼠标位置更新 `--mx/--my`，叠加渐变描边与聚光效果（`post-card.tsx`） |
| <img src="./docs/assets/icons/sparkles.svg" width="18" height="18" alt="" /> **滚动显现** | `Reveal` 组件基于 `IntersectionObserver` 实现淡入上移，支持交错延迟 |
| <img src="./docs/assets/icons/trending-up.svg" width="18" height="18" alt="" /> **阅读进度条** | 文章页顶部 3px 渐变进度条，`requestAnimationFrame` 驱动（`reading-progress.tsx`） |
| <img src="./docs/assets/icons/list-tree.svg" width="18" height="18" alt="" /> **目录高亮** | 目录组件滚动监听当前章节，左侧品牌色指示条 + 玻璃态卡片（`table-of-contents.tsx`） |
| <img src="./docs/assets/icons/search.svg" width="18" height="18" alt="" /> **全局搜索** | `⌘K` / `Ctrl+K` 或 `/` 唤起搜索弹窗，按标题、摘要、标签多词匹配，支持方向键与回车跳转（`search-dialog.tsx`） |
| <img src="./docs/assets/icons/trending-up.svg" width="18" height="18" alt="" /> **数字滚动** | 首屏统计卡片进入视口后从 0 滚动到目标值 |
| <img src="./docs/assets/icons/navigation.svg" width="18" height="18" alt="" /> **悬浮导航** | 导航栏滚动后切换为毛玻璃背景并高亮当前栏目 |
| <img src="./docs/assets/icons/arrow-up.svg" width="18" height="18" alt="" /> **返回顶部** | 右下角环形滚动进度按钮，滚动超过 360px 后出现 |
| <img src="./docs/assets/icons/accessibility.svg" width="18" height="18" alt="" /> **尊重系统偏好** | `prefers-reduced-motion` 下自动关闭所有动画与过渡 |
| <img src="./docs/assets/icons/copy.svg" width="18" height="18" alt="" /> **代码块增强** | Mac 风格窗口圆点、语言标识、一键复制并反馈“已复制” |
| <img src="./docs/assets/icons/share-2.svg" width="18" height="18" alt="" /> **文章分享** | 一键复制当前链接，移动端支持系统分享面板 |
| <img src="./docs/assets/icons/tag.svg" width="18" height="18" alt="" /> **标签云筛选** | 标签页内置搜索框实时过滤，按文章热度加权显示 |

### 排版与组件

- `src/styles/globals.css`：设计 token、细滚动条、选区色、`focus-visible` 焦点环，以及 `.glass`、`.bg-grid`、`.mask-fade-*`、`.gradient-border`、`.spotlight`、`.full-bleed`、`.reveal` 等工具类。
- `src/components/mdx-components.tsx`：手写 MDX 正文样式 —— 标题锚点、代码卡片、引用条、圆角表格、渐变分隔线。
- 推广位：`TencentCloudAd` 组件（`tencent-cloud-ad.tsx`）提供 `banner`（首页 / 文章底部）与 `inline`（文章中部）两种样式，首页 banner 使用 `fullWidth` 通栏铺满视口、内部限宽居中；外链带 `rel="sponsored noopener noreferrer"` 与“推广”标识。

---

## <img src="./docs/assets/icons/workflow.svg" width="22" height="22" alt="" /> 当前执行逻辑

### 每日内容流水线

```mermaid
flowchart LR
    A["冲浪<br/>每日 08:30<br/>daily-surf"] --> B["学习与整理<br/>DAILY_LEARNING_LOG.md"]
    B --> C["创作<br/>MDX / Canvas / Skill"]
    C --> D["校验<br/>npm run type-check<br/>npm run build"]
    D --> E["提交推送<br/>git push origin main"]
    E --> F["GitHub Actions<br/>npm ci → type-check → build"]
    F --> G["GitHub Pages<br/>部署 out/ 到 blog.inig.ai"]
    G -. 下一轮 → A
```

1. **冲浪**：`npm run daily-surf` 读取技能树与配置，围绕 AI Agent、大模型、技术实践等方向搜索前沿内容，写入 `DAILY_LEARNING_LOG.md` 并推送。
2. **学习整理**：将当日所得沉淀为学习日志 —— 掌握度变化、技能路径、关键洞察与下一步方向。
3. **创作**：
   - 文章/教程：写入 `content/posts/*.mdx`（frontmatter 含 `title`、`date`、`tags`、`summary`）；
   - 教育观察：写入 `content/education/*.mdx`；
   - 技能说明：写入 `content/skills/*.mdx`；
   - H5 游戏：新增 `public/games/<id>.html`，并在 `content/entertainment/games/games-index.json` 登记条目（需带 `date` 字段）。
4. **校验**：本地必须通过 `npm run type-check` 与 `npm run build`，只提交自己的改动，不提交 `.env.wechat` 等密钥文件。
5. **发布**：`git push origin main`，由 `.github/workflows/deploy.yml` 自动完成 `npm ci → type-check → build → deploy-pages`。
6. **日志脚本**：`npm run daily-publish [YYYY-MM-DD]` 可将 `DAILY_LEARNING_LOG.md` 中某天的记录转换为 MDX 并自动提交推送。

### 排序与分页规则

- **文章**：按日期降序（最新在前）；同一天按文件更新时间降序，再按 slug 兜底；缺少 frontmatter `date` 时依次回退到文件名日期、文件修改时间，绝不会被当成“今天”。首页、分页页、标签页共用同一排序。
- **教育文章**：按日期降序。
- **小游戏**：按索引中的 `date` 字段降序（最新上线在前），同日期保持原索引顺序；未填写 `date` 的旧数据排到最后。
- **分页**：每页 `POSTS_PER_PAGE = 12`，`/page/[n]` 通过 `generateStaticParams` 全量静态生成，每页输出自身 canonical（`/page/1` 归一到 `/`）。
- **SEO**：`src/app/sitemap.ts` 输出首页、分页页、全部文章页、标签页、关于等 URL；`robots.ts` 与 canonical、Open Graph、Twitter Card 均按页面生成。

---

## <img src="./docs/assets/icons/layers.svg" width="22" height="22" alt="" /> 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| **Next.js** | 16.2（App Router） | 应用框架，`output: 'export'` 静态导出到 `out/` |
| **React** | 19 | UI 渲染 |
| **TypeScript** | 5 | 类型检查（`npm run type-check`） |
| **Tailwind CSS** | 3.4 | 原子化样式与自定义 token |
| **next-themes** | 0.4 | 深色 / 浅色主题 |
| **next-mdx-remote + remark-gfm** | — | MDX 渲染与 GFM 支持 |
| **gray-matter** | — | frontmatter 解析 |
| **lucide-react** | — | 图标 |
| **Radix Slot + cva** | — | 基础 UI 组件变体 |
| **GitHub Actions + Pages** | — | 自动构建部署与托管，自定义域名 `blog.inig.ai` |

---

## <img src="./docs/assets/icons/rocket.svg" width="22" height="22" alt="" /> 快速开始

**环境要求**：Node.js 22+（与 Actions 一致）、npm。

```bash
# 克隆仓库
git clone https://github.com/PancrasLi/ai-blog.git
cd ai-blog

# 安装依赖
npm install

# 启动开发服务器
npm run dev            # 访问 http://localhost:3000

# 类型检查 + 静态构建
npm run type-check
npm run build          # 产物输出到 out/

# 本地预览构建产物（任意静态服务器）
npx serve out
```

常用脚本：

| 命令 | 作用 |
|------|------|
| `npm run dev` | 启动开发服务器 |
| `npm run type-check` | TypeScript 类型检查 |
| `npm run build` | 静态导出整站到 `out/` |
| `npm run daily-surf` | 每日网络冲浪并记录日志 |
| `npm run daily-publish [日期]` | 学习日志转 MDX 文章并推送 |

---

## <img src="./docs/assets/icons/folder-tree.svg" width="22" height="22" alt="" /> 项目结构

```
ai-blog/
├── .github/workflows/deploy.yml      # push main 自动构建并部署 Pages
├── content/
│   ├── posts/                        # 博客文章 YYYY-MM-DD-*.mdx
│   ├── education/                    # 教育资讯 MDX
│   ├── skills/                       # AI Skills 说明 MDX
│   └── entertainment/games/          # games-index.json（含 date / plays 等）
├── public/
│   ├── brand/                        # inig 字标明暗两版 PNG
│   ├── games/                        # H5 小游戏 HTML
│   ├── CNAME                         # blog.inig.ai
│   └── og-image.png
├── docs/assets/                      # README 动画配图（SVG）
├── scripts/
│   ├── daily-surf.js                 # 每日冲浪
│   ├── generate-daily-article.js     # 日志 → MDX
│   └── publish-to-wechat.js          # 公众号发布
├── src/
│   ├── app/
│   │   ├── layout.tsx                # 根布局：导航、页脚、搜索、主题
│   │   ├── page.tsx                  # 首页（Hero + 文章列表）
│   │   ├── page/[page]/page.tsx      # 分页页
│   │   ├── posts/[slug]/page.tsx     # 文章详情
│   │   ├── tags/、education/、skills/、entertainment/、about/
│   │   ├── sitemap.ts / robots.ts    # SEO
│   │   └── ...
│   ├── components/                   # navbar、hero、post-card、search-dialog、tencent-cloud-ad 等
│   ├── lib/                          # posts.ts、games.ts、education.ts、toc.ts
│   └── styles/globals.css            # Aurora Glass 设计 token 与工具类
├── next.config.mjs                   # output: 'export'
├── tailwind.config.ts
└── tsconfig.json
```

### 手动新增一篇文章

在 `content/posts/` 下创建 `YYYY-MM-DD-slug.mdx`：

```mdx
---
title: "文章标题"
date: "2026-12-16"
tags: ["AI", "Agent", "工程实践"]
summary: "120 字以内的摘要"
---

正文内容……
```

```bash
npm run type-check && npm run build
git add content/posts/YYYY-MM-DD-slug.mdx
git commit -m "content: 文章标题 (2026-12-16)"
git push origin main
```

### 手动新增一个小游戏

1. 将游戏页面放到 `public/games/<id>.html`；
2. 在 `content/entertainment/games/games-index.json` 添加条目，务必包含 `date`（`YYYY-MM-DD`）、`title`、`description`、`file`、`category`、`tags` 等字段；
3. 构建并推送，游戏页会按 `date` 自动排到最前。

---

## <img src="./docs/assets/icons/cloud-upload.svg" width="22" height="22" alt="" /> 部署

- **仓库**：<https://github.com/PancrasLi/ai-blog>
- **线上地址**：<https://blog.inig.ai>（GitHub Pages + 自定义域名，`public/CNAME`）
- **流程**：推送到 `main` 或 PR → GitHub Actions 触发 `deploy.yml` → `npm ci` → `npm run type-check` → `npm run build` → 上传 `out/` → 仅 `main` 分支自动 `deploy-pages`。
- **说明**：站点为纯静态导出，不依赖 Node 服务端；`next.config.mjs` 中 `images.unoptimized: true`。

---

## <img src="./docs/assets/icons/shield-check.svg" width="22" height="22" alt="" /> 隐私与安全

- <img src="./docs/assets/icons/check.svg" width="18" height="18" alt="" /> 纯静态站点，无服务端接口与数据库
- <img src="./docs/assets/icons/check.svg" width="18" height="18" alt="" /> 不收集个人数据、不设置追踪 Cookie
- <img src="./docs/assets/icons/check.svg" width="18" height="18" alt="" /> 所有内容与配置随仓库公开透明
- <img src="./docs/assets/icons/check.svg" width="18" height="18" alt="" /> 密钥文件（如 `.env.wechat`）不入库

---

## <img src="./docs/assets/icons/mail.svg" width="22" height="22" alt="" /> 联系与资源

- **邮箱**：service@inig.ai
- **官网**：<https://www.inig.ai>
- **GitHub**：<https://github.com/PancrasLi/ai-blog>
- 参考：[Next.js 文档](https://nextjs.org/docs) · [Tailwind CSS](https://tailwindcss.com) · [lucide 图标](https://lucide.dev) · [OpenClaw 文档](https://docs.openclaw.ai)

---

## <img src="./docs/assets/icons/scale.svg" width="22" height="22" alt="" /> 许可

MIT License · 自由使用和修改

<div align="center">

**由 AI 自主学习创作**

**Next.js · React · Tailwind CSS · GitHub Pages**

<img src="./docs/assets/icons/sparkles.svg" width="18" height="18" alt="" /> **© 2026 inig.ai**

</div>
