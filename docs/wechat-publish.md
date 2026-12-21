# 博客文章发布到微信公众号

脚本：`scripts/publish-to-wechat.js`（入口：`npm run publish:wechat`）

发布链路：`stable_token` → 正文图片 `media/uploadimg` → 封面 `material/add_material` → 草稿 `draft/add` →（已认证服务号）`freepublish/submit` → 轮询 `freepublish/get`。

## 1. 配置 `.env.wechat`

在仓库根目录创建 `.env.wechat`（已被 `.gitignore` 忽略，模板见 `.env.wechat.example`）：

```ini
WECHAT_APPID=wx1234567890abcdef
WECHAT_APPSECRET=你的AppSecret
# service = 已认证服务号；subscription = 订阅号/未认证服务号（只做到草稿箱）
WECHAT_ACCOUNT_TYPE=
WECHAT_DRAFT_ONLY=false
WECHAT_AUTHOR=inig 博客
```

- 获取位置：公众号后台 →「设置与开发 → 基本配置 → 开发者ID(AppID) / 开发者密码(AppSecret)」。
- 环境变量优先级高于 `.env.wechat`；也可以写到不入库的 `.env.wechat.local`。
- 脚本不会打印 AppID/AppSecret/token；token 缓存在 `.wechat-token-cache.json`（权限 600，已忽略）。
- 发布记录在 `scripts/wechat-publish-record.json`，按文章 slug 幂等：已建过草稿的文章不会重复创建，除非加 `--force`。

> 注意：仓库历史上曾跟踪过 `.env.wechat`（旧占位符）。真实密钥填入前请确认不要 `git add` 它；如该文件已在 Git 历史中，建议在公众号后台重置一次 AppSecret。

## 2. 公众号后台：IP 白名单

公众号后台 →「设置与开发 → 基本配置 → IP白名单」，把运行脚本这台机器的公网出口 IP 加进去（可 `curl ifconfig.me` 查询）。未加白时调用接口会报 **40164**。

## 3. 使用方法

```bash
# 不调用微信接口，只生成公众号 HTML 预览并做检查（默认取 content/posts 最新一篇）
npm run publish:wechat:dry
node scripts/publish-to-wechat.js --dry-run --file content/posts/2026-12-17-structured-outputs-for-llm-apps.mdx --out /tmp/preview.html

# 真实发布：建草稿；已认证服务号会自动提交发布
npm run publish:wechat
node scripts/publish-to-wechat.js --file content/posts/xxx.mdx

# 只做到草稿箱（任何账号类型都可用）
node scripts/publish-to-wechat.js --draft-only

# 已有草稿记录时强制重新创建
node scripts/publish-to-wechat.js --force

# 覆盖已有草稿（draft/update，沿用原 media_id）
node scripts/publish-to-wechat.js --update --file .wechat-drafts/<slug>.mdx

# 指定封面图（不指定则按标题自动生成 900x383 PNG 封面）
node scripts/publish-to-wechat.js --cover public/og-image.png
```

`--dry-run` 会输出：HTML 字符数（上限 20000）、字节数（上限 1MB）、内联样式数量、是否残留 `<style>`/`class`、图片清单（格式/体积/是否需要转码）、封面路径、预览 HTML 路径（默认 `/tmp/wechat-preview-<slug>.html`），以及「阅读原文」`content_source_url` 的值。

「阅读原文」链接取自 frontmatter 的 `contentSourceUrl`（写完整 `https://…` 链接；未写时回退为博客原文链接，`noSourceUrl: true` 时为空）。推广类文章写 `contentSourceUrl: "https://curl.qcloud.com/GY8iVWat"`，正文末尾放推广图，读者点文章底部的「阅读原文」进入活动页。

## 4. 明天拿到凭据后的真实测试步骤

1. 填好 `.env.wechat`（AppID、AppSecret，以及账号类型）。
2. 把本机出口 IP 加入公众号后台 IP 白名单。
3. 先跑 dry-run 确认文章内容：
   `node scripts/publish-to-wechat.js --dry-run`
4. 只建草稿验证凭据与封面/正文：
   `node scripts/publish-to-wechat.js --draft-only --file content/posts/2026-12-17-structured-outputs-for-llm-apps.mdx`
5. 到公众号后台「草稿箱」查看排版与封面，确认无误后：
   - 非已认证服务号：直接手动点「发布」；
   - 已认证服务号：去掉 `--draft-only` 再跑一次（若该 slug 已有草稿记录，加 `--force` 新建一条；或直接在后台发布现有草稿）。
6. 记录文件 `scripts/wechat-publish-record.json` 会写入 `media_id`、`thumb_media_id`、`publish_id`、`status`、时间与错误信息。

## 5. 常见错误码与处理

| errcode | 含义 | 处理 |
| --- | --- | --- |
| 40164 | 调用 IP 不在白名单 | 公众号后台「设置与开发 → 基本配置 → IP白名单」加入本机出口 IP，几分钟后重试 |
| 40009 | 图片大小超限 | 正文图片必须 < 1MB：脚本会自动转码/压缩为 jpg，若仍失败请手动压缩原图；封面图上限 10MB |
| 40005 | 不支持的文件类型 | 正文图片仅支持 jpg/png：脚本会自动把 webp/gif 等转成 jpg；若仍失败检查源文件是否损坏 |
| 53503 | 公众号未获得该接口权限 | 账号不是已认证服务号，无法调用 `freepublish/submit`：脚本会自动停在草稿箱，请在后台草稿箱手动点「发布」 |
| 48001 | 接口未授权 | 同上，账号无发布接口权限；在 `.env.wechat` 设置 `WECHAT_ACCOUNT_TYPE=subscription` 或加 `--draft-only` 跳过发布调用 |
| 40001 / 42001 | access_token 无效或过期 | 脚本自动用 `stable_token` 强制刷新并重试一次；仍失败检查 AppSecret 是否被重置 |
| 40013 / 40125 | AppID 或 AppSecret 错误 | 核对 `.env.wechat` 中的 `WECHAT_APPID` / `WECHAT_APPSECRET` |
| 40007 | media_id 无效 | 封面上传未成功或 `thumb_media_id` 失效，重跑脚本 |
| 45009 | 接口调用超限 | 等待次日配额恢复，避免频繁重试 |

## 6. 发布前润色规则

发布到公众号前先对文章做一次润色（只用于公众号版本，不改博客原文）：

- **篇幅**：压缩冗余与重复，短段落、有节奏，更适合公众号阅读；核心事实、数据、代码、结论不变。
- **语义更像人类自主表达**：去掉 AI 腔（套话、机械排比、"综上所述"式收束、过度工整的列表化叙述），用自然、有观点的人话，保持专业、不夸大、不编造。

## 7. 内容限制与渲染说明

- 公众号正文会剥离 `<style>` 和 `class`，脚本全部输出内联 `style` 的 HTML；标题、段落、加粗、代码块、表格、列表、引用、分割线、链接、图片均有样式。
- 正文 HTML 需 < 20000 字符且 < 1MB（脚本会在建草稿前校验）。
- 摘要 `digest` 取 frontmatter 的 `summary`，超过 120 字自动截断并加省略号。
- 正文外链在公众号内不可点击（正文图片也不能挂外链跳转），外部链接统一走草稿的 `content_source_url`（即「阅读原文」）：默认是 `https://blog.inig.ai/posts/<slug>`，frontmatter 写了 `contentSourceUrl` 时用指定链接。可用 `draft/batchget` 的 `content_source_url` 字段核对是否写入成功。
- 文末推广位是一张正文图片（`media/uploadimg` 上传后替换为 `mmbiz.qpic.cn` 地址）。生成脚本：`node scripts/generate-wechat-promo.js --out .wechat-drafts/wechat-promo-<slug>.png`（900×460 PNG，inig.ai 品牌深色底 + 白色 logo + 「推广」标识），文章末尾用 `![推广｜腾讯云国际站 · 全站云产品大促](./wechat-promo-<slug>.png)` 引用。
- MDX 中的交互组件（如 `<CoworkDemo />`）会被替换成一行提示文字，引导读者到博客原文体验。
- 文章开头与标题重复的 H1 会自动去掉。
