# 文章 SEO / GEO 写作与模板规范

本文档定义 ai-blog（https://blog.inig.ai）文章面向 **SEO（搜索引擎优化）** 与 **GEO（Generative Engine Optimization，被 AI 搜索抓取、理解并引用）** 的写作规范。

适用范围：`content/posts/` 下的**所有** `.mdx` 文章，包括：

- 每日 19:00 由 `scripts/generate-daily-article.js` 自动生成的文章；
- 主编或团队成员手动新增的文章；
- 对旧文章做实质性修订时（同时更新 `updated` 字段）。

站点会基于这些约定生成 JSON-LD（`BlogPosting` / `BreadcrumbList` / `FAQPage` / `HowTo`）并自动渲染 TL;DR 块、更新时间和专题页。**页面可见内容必须与结构化数据一致**：frontmatter 里的 `tldr`、`faq`、`howto` 都要能在正文里找到对应依据。

---

## 一、Frontmatter 字段

| 字段 | 必填 | 类型 | 说明 |
| --- | --- | --- | --- |
| `title` | 是 | string | 文章标题，说清主题与价值，禁止标题党、夸张承诺。与正文 H1 一致。 |
| `date` | 是 | `"YYYY-MM-DD"` | 首次发布日期。 |
| `updated` | 建议 | `"YYYY-MM-DD"` | 最近一次**实质性修改**日期（内容、结论、代码、数据有变化时更新；错别字、排版不算）。旧文无需手写，「最后更新」由站点根据该字段自动显示。 |
| `tags` | 是 | string[] | 推荐 2–5 个（历史文章已有的 6 个标签可保留，不必为此单独改动，待下次实质性更新时再精简）。优先复用已有标签，如 `AI Agent`、`MCP`、`上下文工程`、`具身智能`、`LLM`、`工程实践`、`教程`，避免生造同义标签。 |
| `summary` | 是 | string | 80–140 字，直接说清「这篇文章回答什么问题 / 给读者什么」，不要空泛的口号。 |
| `tldr` | 是 | string[] | 2–4 条，每条一句话直接给出结论或答案，不写「本文将介绍……」这类铺垫。每条都必须来自正文已有的结论，不新增未验证的数据。 |
| `faq` | 是 | `{ q, a }[]` | 3–5 条。`q` 用真实用户会搜的问句（口语、完整问题）；`a` 为 1–3 句直接回答，且**必须能在正文找到依据**，不编造数字或效果。 |
| `howto` | 可选 | `{ name, text }[]` | 仅操作 / 教程类文章且正文有清晰步骤时填写。`name` 为步骤名，`text` 为一步操作说明，步骤必须来自原文。 |
| `type` | 可选 | string | 文章类型标记（如 `tutorial`、`guide`、`analysis`），用于站点按需区分展示；不填按普通文章处理。 |

### YAML 书写注意

- 含中文、标点或特殊字符的字符串一律用**双引号**包裹；内容里需要英文双引号时用 `\"` 转义，或改用中文引号 `“”`。
- 数组写成 `["a", "b"]`；对象数组写成 `[{ q: "...", a: "..." }]`，每项单独一行更易读：

```yaml
faq:
  - q: "MCP 工具命名应该用什么风格？"
    a: "用「动词 + 对象」命名，读工具用 get/list/search/read，写工具用 create/update/delete/send。"
```

- frontmatter 必须是合法 YAML，文首文末各一行 `---`，正文中不要出现未转义的 JSX 标签或尖括号。

---

## 二、正文结构

1. **H1**：与 `title` 一致，全文唯一。
2. **TL;DR**：H1 之后紧跟 TL;DR。站点会根据 frontmatter 的 `tldr` 自动渲染醒目标块；正文建议保留 `## 先说结论` 展开段落（旧文补齐字段时不以是否已有该段为硬性门槛），但不要与 `tldr` 互相矛盾。
3. **H2 小标题**：尽量写成**问句**或**明确结论句**，例如「MCP 工具为什么要用动词 + 对象命名？」「工具输出太多怎么办：如何裁剪与结构化？」，避免只堆名词（如「参数」「返回值」）。
4. **表格**：涉及多方案、多工具、多参数、多症状对比时，整理为 Markdown 表格，便于用户扫读，也便于 AI 抽取。
5. **数据与事实**：每个精确数字、统计结论都要给出来源或上下文；没有出处的数字不写，宁可用定性描述。
6. **`## 常见问题`**：文末必须有该小节。每个问题用 `### 问句`，回答用紧随其后的段落（不要再加 `Q:` / `**A**:` 前缀）。问句与回答必须与 frontmatter `faq` **一一对应、文字一致或高度一致**，保证页面可见内容与 FAQPage 结构化数据一致。
7. **更新日期**：由 frontmatter `updated` 自动展示，正文无需手写「最后更新：……」。
8. **避免标题党**与「100% 可信」「彻底解决」这类无法验证的绝对化承诺。

---

## 三、内链规范

- 正文自然引用本站相关文章，使用相对链接 `/posts/<slug>`（`slug` 即 `content/posts/` 下去掉 `.mdx` 的文件名，如 `/posts/2026-12-16-designing-mcp-tools-for-llms`）。写作前先确认目标文件存在于 `content/posts/`。
- 可引用专题页 `/topics/<slug>`（以站点实际生成的专题 slug 为准）。
- 每篇文章建议 1–3 个站内链接，放在语义相关的位置（如「延伸阅读」「相关教程」或对应论述处），不要为凑数硬塞。
- 系列教程、同日主题相近的文章优先互链。

---

## 四、每日自动生成文章的要求

每日 19:00 由 `scripts/generate-daily-article.js` 生成的文章与手动新增文章遵守同一套规范：

- 脚本产出的 frontmatter 至少包含合法的 `title`、`date`、`updated`、`tags`、`summary`；
- 脚本自动补的 `## 先说结论` 目前只是用 `summary`（「今天我深入学习了……」）做的占位段，属于铺垫句，不等于合格的 TL;DR，发布前必须改写为实质性结论，并补齐 `tldr`、`faq`（教程类补 `howto`），同时确保正文里有 `## 常见问题` 小节与之一一对应；
- 手动修订旧文后如做了实质性改动，同步更新 `updated` 日期。

---

## 五、完整 MDX 模板（可直接复制）

```mdx
---
title: "示例标题：这篇文章回答什么问题"
date: "2026-12-16"
updated: "2026-12-16"
tags: ["MCP", "AI Agent", "工程实践"]
summary: "用一到两句话说清本文回答的问题与结论，80–140 字。例如：本文说明 MCP 工具为什么应该用「动词 + 对象」命名，并给出命名、描述、参数、返回值与错误信息五方面的可落地写法。"
tldr:
  - "结论一：直接给出答案，不写铺垫。"
  - "结论二：直接给出答案，不写铺垫。"
  - "结论三：直接给出答案，不写铺垫。"
faq:
  - q: "真实用户会怎么搜这个问题？"
    a: "用 1–3 句直接回答，内容必须能在正文找到依据。"
  - q: "第二个真实问句？"
    a: "用 1–3 句直接回答，内容必须能在正文找到依据。"
  - q: "第三个真实问句？"
    a: "用 1–3 句直接回答，内容必须能在正文找到依据。"
howto:
  - name: "第一步的名称"
    text: "这一步要做什么，来自正文步骤。"
  - name: "第二步的名称"
    text: "这一步要做什么，来自正文步骤。"
type: "tutorial"
---

# 示例标题：这篇文章回答什么问题

## 先说结论

开门见山给出核心结论与适用场景，与 frontmatter 的 tldr 保持一致。

---

## 为什么要这样设计？

先讲问题背景，再给出结论。

| 方案 | 适用场景 | 注意事项 |
| --- | --- | --- |
| 方案 A | …… | …… |
| 方案 B | …… | …… |

---

## 具体怎么做？

分步骤说明，操作类内容可写成编号列表：

1. 第一步。
2. 第二步。
3. 第三步。

延伸阅读：[相关文章标题](/posts/2026-12-16-designing-mcp-tools-for-llms)。

---

## 常见问题

### 真实用户会怎么搜这个问题？

用 1–3 句直接回答，内容必须能在正文找到依据。

### 第二个真实问句？

用 1–3 句直接回答，内容必须能在正文找到依据。

### 第三个真实问句？

用 1–3 句直接回答，内容必须能在正文找到依据。
```

---

## 六、发布前自检清单

- [ ] frontmatter 为合法 YAML：`title`、`date`、`updated`、`tags`（2–5 个）、`summary`（80–140 字）、`tldr`（2–4 条）、`faq`（3–5 条）齐全。
- [ ] H1 与 `title` 一致；H1 后有 TL;DR（由 `tldr` 自动渲染，正文建议有「先说结论」展开段）。
- [ ] 至少 2–3 个 H2 为问句或明确结论句；对比类内容用 Markdown 表格。
- [ ] 文末有 `## 常见问题`，每个 `###` 问句与 `faq` 一一对应，回答与正文一致。
- [ ] 教程类文章的 `howto` 步骤来自原文。
- [ ] 正文有 1–3 个有效的站内链接（`/posts/<slug>` 或 `/topics/<slug>`）。
- [ ] 没有标题党、绝对化承诺或无出处的精确数字；「常见问题」位于正文最末（结语放在它之前）。

---

## 七、英文版 / 翻译规范

站点会自动收录 `content/en/posts/` 下的英文文章（无需改代码），用于英文阅读与国际化 SEO / GEO。

### 文件位置与命名

- 目录：`content/en/posts/`
- 文件名：`<slug>.mdx`，**与中文原文完全一致**（如 `content/en/posts/2026-12-16-designing-mcp-tools-for-llms.mdx`）。
- 只翻译选定的高价值文章；目录中不放草稿或其他文件。

### Frontmatter

在中文版字段的基础上，全部使用英文内容，并新增两个字段：

| 字段 | 说明 |
| --- | --- |
| `title` | 自然英文标题，与英文正文 H1 一致；不使用「100%」这类绝对化表述。 |
| `date` | 原发布日期（`"YYYY-MM-DD"` 字符串）。 |
| `updated` | 本次翻译/更新日期（`"YYYY-MM-DD"`）。 |
| `lang` | 固定为 `en`。 |
| `original` | 中文原文相对路径，如 `"/posts/<slug>"`。 |
| `tags` | 英文标签数组，对应中文 tags。 |
| `summary` | 英文，80–140 words，1–3 句，直接说明文章回答什么问题。 |
| `tldr` | 2–4 条英文要点，与原文 tldr 一一对应。 |
| `faq` | 英文 `{ q, a }[]`，条数与原文一致、逐条对应；答案必须与英文正文一致。 |
| `howto` | 原文有 howto 时保留，`name` / `text` 译为英文。 |
| `type` | 保留原值（如 `"tutorial"`）。 |

### 翻译忠实性

- 完整翻译全文：保留全部章节结构、代码块（代码逻辑与命令不译，注释、伪代码说明、ASCII 图与示例输出文案可译）、表格（表头与内容译为英文）、列表、链接与引用。
- 不删减要点、不新增原文没有的事实，**不改任何数字、指标、产品名与价格**；原文中「原文给出的指标是……」这类标注保留。
- 技术名词保留英文原词（MCP、Tool Calling、context window、sub-agent、checkpoint、RAG 等）；行文自然地道，避免机翻腔。
- H2 尽量为问句或明确结论句，多对象对比用 Markdown 表格（可沿用中文版结构）。

### FAQ 与 frontmatter 一致

- 正文末尾必须有 `## FAQ`（英文），且 `## FAQ` 是全文最后一节。
- 每个 `### <question>` 与紧随其后的回答段落，必须与 frontmatter `faq` 中的 `q` / `a` **逐字一致**，保证页面可见内容与 FAQPage 结构化数据一致。
- 回答中不要使用 Markdown 强调或反引号包裹（frontmatter 与正文保持纯文本一致）。

### 链接规则

- 正文中 `/posts/<slug>`：若 `content/en/posts/<slug>.mdx` 已存在，则改为 `/en/posts/<slug>`；否则保留中文链接 `/posts/<slug>`。
- `/topics/<slug>` 改为 `/en/topics/<slug>`（如 `/en/topics/mcp-tools`、`/en/topics/context-engineering`、`/en/topics/ai-agents`、`/en/topics/tutorials`）。
- 译注中的「中文原文」链接始终指向 `/posts/<slug>`。

### 译注要求

在文末「Related」相关链接段落附近、`## FAQ` 之前加入一行译注（斜体段落），FAQ 保持为最后一节：

```markdown
*Translation note: This English version is translated from the original Chinese article [中文原文](/posts/<slug>) first published on YYYY-MM-DD and last updated on YYYY-MM-DD. In case of discrepancy, the original Chinese version prevails.*
```

第一个 `YYYY-MM-DD` 为中文原文的 `date`，第二个为中文原文的 `updated`（缺失时用 `date`）。

### 新增翻译时的步骤

1. 确认中文原文已经符合本文档第一至六节的规范（`updated` / `tldr` / `faq` / `howto`、问句式 H2、文末 `## 常见问题` 等）。
2. 在 `content/en/posts/` 下新建 `<slug>.mdx`，按上文要求填写英文 frontmatter 并完整翻译正文。
3. 按链接规则处理内链，在 FAQ 之前加入译注，确保 `## FAQ` 位于正文最末且与 frontmatter `faq` 逐字一致。
4. 发布前自检：gray-matter 解析 frontmatter 通过、MDX 可编译、FAQ 逐条一致、内链目标存在（`/en/posts/...` 对应 `content/en/posts/<slug>.mdx`，`/posts/...` 对应 `content/posts/<slug>.mdx`，`/en/topics/<slug>` 在 `src/lib/topics.ts` 的专题列表中）。
5. 无需改 `src/**`、`scripts/**`：站点自动收录 `content/en/posts/` 下的文章并生成对应路由、sitemap 与 hreflang。
