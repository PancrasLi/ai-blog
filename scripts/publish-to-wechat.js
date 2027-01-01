#!/usr/bin/env node
/**
 * 博客文章一键发布到微信公众号
 *
 * 链路：
 *   stable_token -> 正文图片 media/uploadimg -> 封面 material/add_material
 *   -> 草稿 draft/add -> （已认证服务号）freepublish/submit -> 轮询 freepublish/get
 *
 * 用法：
 *   node scripts/publish-to-wechat.js [--file <mdx>] [--dry-run] [--force]
 *                                     [--update] [--draft-only] [--out <preview.html>]
 *                                     [--cover <图片路径>]
 *
 * 凭据只从环境变量或 .env.wechat 读取，绝不打印到日志，也不写入发布记录。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const POSTS_DIR = path.join(ROOT, 'content', 'posts');
const PUBLIC_DIR = path.join(ROOT, 'public');
const RECORD_FILE = path.join(ROOT, 'scripts', 'wechat-publish-record.json');
const TOKEN_CACHE_FILE = path.join(ROOT, '.wechat-token-cache.json');
const API = 'https://api.weixin.qq.com/cgi-bin';
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://blog.inig.ai').replace(/\/$/, '');

const LIMITS = {
  contentChars: 20000,
  contentBytes: 1024 * 1024, // 1MB
  uploadImgBytes: 1024 * 1024, // 正文图片 < 1MB
  digestChars: 120,
  titleChars: 64,
};

// ====================== 工具函数 ======================

function parseArgs(argv) {
  const args = {
    file: null,
    dryRun: false,
    force: false,
    update: false,
    draftOnly: false,
    out: null,
    cover: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--file') args.file = argv[++i];
    else if (a === '--dry-run') args.dryRun = true;
    else if (a === '--force') args.force = true;
    else if (a === '--update') args.update = true;
    else if (a === '--draft-only' || a === '--no-publish') args.draftOnly = true;
    else if (a === '--out' || a === '--preview') args.out = argv[++i];
    else if (a === '--cover') args.cover = argv[++i];
    else if (a === '--help' || a === '-h') {
      console.log(
        '用法: node scripts/publish-to-wechat.js [--file <mdx>] [--dry-run] [--force] [--update] [--draft-only] [--out <preview.html>] [--cover <img>]'
      );
      process.exit(0);
    } else {
      console.error(`未知参数: ${a}`);
      process.exit(2);
    }
  }
  return args;
}

function parseEnvFile(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  const text = fs.readFileSync(file, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq <= 0) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function loadEnv() {
  const fileEnv = {
    ...parseEnvFile(path.join(ROOT, '.env.wechat')),
    ...parseEnvFile(path.join(ROOT, '.env.wechat.local')),
  };
  const get = (key) => (process.env[key] ?? fileEnv[key] ?? '').trim();
  return {
    appid: get('WECHAT_APPID'),
    secret: get('WECHAT_APPSECRET'),
    accountType: get('WECHAT_ACCOUNT_TYPE').toLowerCase(), // service | subscription | ''
    draftOnly: /^(1|true|yes)$/i.test(get('WECHAT_DRAFT_ONLY')),
    author: get('WECHAT_AUTHOR'),
  };
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function charLength(s) {
  return [...String(s)].length;
}

function truncateChars(s, n) {
  const arr = [...String(s)];
  return arr.length <= n ? arr.join('') : arr.slice(0, n).join('');
}

function fmtBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function slugFromFile(file) {
  return path.basename(file).replace(/\.mdx?$/i, '');
}

function findLatestPost() {
  const files = fs
    .readdirSync(POSTS_DIR)
    .filter((f) => /\.mdx?$/i.test(f) && /^\d{4}-\d{2}-\d{2}-/.test(f))
    .sort((a, b) => b.localeCompare(a));
  if (!files.length) throw new Error('content/posts 下没有找到文章');
  return path.join(POSTS_DIR, files[0]);
}

function loadArticle(file) {
  const abs = path.resolve(process.cwd(), file);
  if (!fs.existsSync(abs)) throw new Error(`文章不存在: ${abs}`);
  const raw = fs.readFileSync(abs, 'utf8');
  const { data, content } = matter(raw);
  const slug = slugFromFile(abs);
  return {
    file: abs,
    filename: path.basename(abs),
    slug,
    title: (data.title || slug).trim(),
    date: data.date || '',
    tags: Array.isArray(data.tags) ? data.tags : [],
    summary: (data.summary || data.description || '').trim(),
    author: (data.author || '').trim(),
    cover: data.cover || data.image || '',
    body: content,
    url: `${SITE_URL}/posts/${slug}`,
    sourceUrl: data.noSourceUrl ? '' : `${SITE_URL}/posts/${slug}`,
    // 「阅读原文」链接（content_source_url）：frontmatter 可用 contentSourceUrl 显式指定（如推广活动页）；
    // 未指定时回退为博客原文链接，noSourceUrl 时为文章内链接，否则为空。
    contentSourceUrl: String(
      data.contentSourceUrl || data.sourceUrl || (data.noSourceUrl ? '' : `${SITE_URL}/posts/${slug}`) || ''
    ).trim(),
  };
}

// ====================== Markdown -> 公众号内联样式 HTML ======================

const S = {
  section:
    'font-size:16px;line-height:1.75;color:#333;word-break:break-word;letter-spacing:0.5px;font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;',
  h2: 'font-size:20px;font-weight:bold;margin:28px 0 14px;padding-left:10px;border-left:4px solid #2563eb;line-height:1.4;color:#111;',
  h3: 'font-size:17px;font-weight:bold;margin:22px 0 10px;color:#111;line-height:1.5;',
  h4: 'font-size:16px;font-weight:bold;margin:18px 0 8px;color:#111;line-height:1.5;',
  p: 'margin:0 0 16px;line-height:1.75;',
  strong: 'font-weight:bold;color:#111;',
  em: 'font-style:italic;',
  del: 'text-decoration:line-through;color:#888;',
  codeInline:
    'background:#f3f4f6;color:#c7254e;padding:2px 5px;border-radius:4px;font-size:14px;font-family:Menlo,Consolas,Monaco,monospace;',
  pre: 'background:#1e293b;color:#e2e8f0;padding:14px 16px;border-radius:8px;overflow-x:auto;font-size:13px;line-height:1.6;margin:0 0 16px;white-space:pre;',
  preCode:
    'font-family:Menlo,Consolas,Monaco,monospace;font-size:13px;color:#e2e8f0;background:none;',
  blockquote:
    'margin:0 0 16px;padding:10px 14px;background:#f8fafc;border-left:3px solid #94a3b8;color:#475569;',
  ul: 'margin:0 0 16px;padding-left:22px;list-style-type:disc;',
  ol: 'margin:0 0 16px;padding-left:22px;list-style-type:decimal;',
  li: 'margin:0 0 6px;line-height:1.75;',
  tableWrap: 'overflow-x:auto;margin:0 0 16px;',
  table: 'border-collapse:collapse;width:100%;font-size:14px;line-height:1.6;',
  th: 'border:1px solid #e2e8f0;background:#f8fafc;padding:8px 10px;font-weight:bold;text-align:left;color:#111;',
  td: 'border:1px solid #e2e8f0;padding:8px 10px;text-align:left;',
  hr: 'border:none;border-top:1px solid #e5e7eb;margin:24px 0;height:0;',
  a: 'color:#2563eb;text-decoration:none;border-bottom:1px solid #93c5fd;',
  img: 'max-width:100%;height:auto;display:block;margin:0 auto 16px;border-radius:6px;',
  jsxPlaceholder:
    'margin:0 0 16px;padding:12px 14px;background:#eff6ff;border:1px dashed #93c5fd;border-radius:8px;color:#1d4ed8;font-size:14px;',
};

function renderMarkdown(body, ctx) {
  // 去掉 MDX 顶层 import/export 行与注释
  let src = body
    .replace(/^\s*import\s+.*$/gm, '')
    .replace(/^\s*export\s+(const|default|function)\s+.*$/gm, '')
    .replace(/^\{?\/\*[\s\S]*?\*\/\}?\s*$/gm, '');

  const tree = unified().use(remarkParse).use(remarkGfm).parse(src);

  function children(node) {
    return (node.children || []).map(render).join('');
  }

  function render(node) {
    switch (node.type) {
      case 'root': {
        // 去掉与标题重复的首个 H1
        const kids = [...(node.children || [])];
        const firstIdx = kids.findIndex((k) => k.type !== 'html' && k.type !== 'thematicBreak');
        if (firstIdx >= 0 && kids[firstIdx].type === 'heading' && kids[firstIdx].depth === 1) {
          kids.splice(firstIdx, 1);
        }
        return `<section style="${S.section}">${kids.map(render).join('')}</section>`;
      }
      case 'heading': {
        const tag = `h${Math.min(Math.max(node.depth, 2), 4)}`;
        const style = node.depth === 2 ? S.h2 : node.depth === 3 ? S.h3 : S.h4;
        return `<${tag} style="${style}">${children(node)}</${tag}>`;
      }
      case 'paragraph':
        return `<p style="${S.p}">${children(node)}</p>`;
      case 'text':
        return escapeHtml(node.value);
      case 'strong':
        return `<strong style="${S.strong}">${children(node)}</strong>`;
      case 'emphasis':
        return `<em style="${S.em}">${children(node)}</em>`;
      case 'delete':
        return `<del style="${S.del}">${children(node)}</del>`;
      case 'inlineCode':
        return `<code style="${S.codeInline}">${escapeHtml(node.value)}</code>`;
      case 'code': {
        const lang = node.lang ? ` data-lang="${escapeHtml(node.lang)}"` : '';
        return `<pre style="${S.pre}"><code${lang} style="${S.preCode}">${escapeHtml(node.value)}</code></pre>`;
      }
      case 'blockquote':
        return `<blockquote style="${S.blockquote}">${children(node)}</blockquote>`;
      case 'list': {
        const tag = node.ordered ? 'ol' : 'ul';
        const start = node.ordered && node.start && node.start !== 1 ? ` start="${node.start}"` : '';
        return `<${tag}${start} style="${node.ordered ? S.ol : S.ul}">${children(node)}</${tag}>`;
      }
      case 'listItem': {
        // 任务列表 / 紧凑列表
        const inner = (node.children || []).map(render).join('');
        return `<li style="${S.li}">${inner.replace(/^<p style="[^"]*">([\s\S]*?)<\/p>/, '$1')}</li>`;
      }
      case 'table':
        return `<section style="${S.tableWrap}"><table style="${S.table}"><tbody>${children(node)}</tbody></table></section>`;
      case 'tableRow':
        return `<tr>${children(node)}</tr>`;
      case 'tableCell': {
        const tag = node.__header ? 'th' : 'td';
        return `<${tag} style="${node.__header ? S.th : S.td}">${children(node)}</${tag}>`;
      }
      case 'thematicBreak':
        return `<hr style="${S.hr}">`;
      case 'break':
        return '<br>';
      case 'link': {
        let href = node.url || '';
        if (href.startsWith('/')) href = SITE_URL + href;
        return `<a href="${escapeHtml(href)}" style="${S.a}">${children(node)}</a>`;
      }
      case 'image': {
        const token = ctx.registerImage(node.url, node.alt || '');
        return `<img src="${token}" alt="${escapeHtml(node.alt || '')}" style="${S.img}">`;
      }
      case 'imageReference': {
        const def = (ctx.definitions || {})[node.identifier];
        const url = def ? def.url : '';
        if (!url) return children(node);
        const token = ctx.registerImage(url, node.alt || '');
        return `<img src="${token}" alt="${escapeHtml(node.alt || '')}" style="${S.img}">`;
      }
      case 'definition':
        return '';
      case 'html': {
        const v = (node.value || '').trim();
        if (!v) return '';
        // 原始 <img> 也纳入图片处理
        const imgMatch = v.match(/^<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>$/i);
        if (imgMatch) {
          const token = ctx.registerImage(imgMatch[1], '');
          return `<img src="${token}" alt="" style="${S.img}">`;
        }
        // MDX 交互组件（大写开头）替换为提示块
        const compMatch = v.match(/^<([A-Z][A-Za-z0-9]*)\b[^>]*?\/?>$/);
        if (compMatch) {
          if (compMatch[1] && !v.startsWith('</')) {
            return `<section style="${S.jsxPlaceholder}">【交互演示组件 ${escapeHtml(compMatch[1])}：请在博客原文中体验】</section>`;
          }
          return '';
        }
        // 其他简单 HTML 保留
        return v;
      }
      case 'mdxjsEsm':
      case 'mdxFlowExpression':
      case 'mdxTextExpression':
        return '';
      case 'footnoteReference':
        return `[${escapeHtml(String(node.label ?? node.identifier ?? ''))}]`;
      case 'footnoteDefinition':
        return `<section style="font-size:13px;color:#666;margin:0 0 10px;">${children(node)}</section>`;
      default:
        if (node.children) return children(node);
        if (typeof node.value === 'string') return escapeHtml(node.value);
        return '';
    }
  }

  // 标记表头单元格
  (function markHeaders(n) {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'table') {
      for (const row of n.children || []) {
        for (const cell of row.children || []) cell.__header = true;
      }
      return;
    }
    for (const c of n.children || []) markHeaders(c);
  })(tree);

  // 收集 linkReference 定义
  const definitions = {};
  (function collectDefs(n) {
    if (!n || typeof n !== 'object') return;
    if (n.type === 'definition') definitions[n.identifier] = n;
    for (const c of n.children || []) collectDefs(c);
  })(tree);
  ctx.definitions = definitions;

  return render(tree);
}

// ====================== 图片处理 ======================

function resolveImageSource(src, articleFile) {
  if (/^https?:\/\//i.test(src)) return { kind: 'remote', value: src };
  if (src.startsWith('data:')) return { kind: 'data', value: src };
  let p = src.startsWith('/') ? path.join(PUBLIC_DIR, src) : path.resolve(path.dirname(articleFile), src);
  if (!fs.existsSync(p)) {
    // 回退到 public 下按相对路径找
    const alt = path.join(PUBLIC_DIR, src.replace(/^\//, ''));
    if (fs.existsSync(alt)) p = alt;
  }
  return { kind: 'local', value: p };
}

async function inspectImage(src, articleFile) {
  const resolved = resolveImageSource(src, articleFile);
  const info = { src, kind: resolved.kind, path: resolved.value, exists: true, format: null, bytes: 0, width: 0, height: 0, needsConvert: false, reason: '' };
  if (resolved.kind === 'remote') {
    info.exists = true;
    info.note = '远程图片：发布时下载后上传';
    return info;
  }
  if (resolved.kind === 'data') {
    info.note = 'data URI 图片';
    return info;
  }
  if (!fs.existsSync(resolved.value)) {
    info.exists = false;
    info.reason = '文件不存在';
    info.needsConvert = true;
    return info;
  }
  const buf = fs.readFileSync(resolved.value);
  info.bytes = buf.length;
  try {
    const meta = await sharp(buf).metadata();
    info.format = meta.format;
    info.width = meta.width;
    info.height = meta.height;
  } catch (e) {
    info.reason = `无法解析为图片: ${e.message}`;
    info.needsConvert = true;
    return info;
  }
  if (info.format === 'gif' && info.bytes < LIMITS.uploadImgBytes) {
    // 动图（GIF）保持原样，发布时走 material/add_material 上传以保留动画
    info.note = 'GIF 动图：走 material/add_material 上传';
  } else if (!['jpeg', 'png'].includes(info.format)) {
    info.needsConvert = true;
    info.reason = `格式 ${info.format} 不是 jpg/png`;
  } else if (info.bytes >= LIMITS.uploadImgBytes) {
    info.needsConvert = true;
    info.reason = `体积 ${fmtBytes(info.bytes)} ≥ 1MB`;
  }
  return info;
}

async function prepareImageBuffer(src, articleFile) {
  const resolved = resolveImageSource(src, articleFile);
  let buf;
  if (resolved.kind === 'remote') {
    const res = await fetch(resolved.value);
    if (!res.ok) throw new Error(`下载图片失败 ${resolved.value}: HTTP ${res.status}`);
    buf = Buffer.from(await res.arrayBuffer());
  } else if (resolved.kind === 'data') {
    buf = Buffer.from(resolved.value.split(',')[1] || '', 'base64');
  } else {
    if (!fs.existsSync(resolved.value)) throw new Error(`图片不存在: ${resolved.value}`);
    buf = fs.readFileSync(resolved.value);
  }
  const meta = await sharp(buf).metadata();
  if (meta.format === 'gif' && buf.length < LIMITS.uploadImgBytes) {
    return { buffer: buf, filename: path.basename(resolved.value || 'image'), mime: 'image/gif' };
  }
  const okFormat = ['jpeg', 'png'].includes(meta.format);
  if (okFormat && buf.length < LIMITS.uploadImgBytes) {
    return { buffer: buf, filename: path.basename(resolved.value || 'image'), mime: meta.format === 'png' ? 'image/png' : 'image/jpeg' };
  }
  // 转码 / 压缩为 jpg，逐步降质量直到 < 1MB
  let quality = 82;
  let out;
  for (let i = 0; i < 8; i++) {
    out = await sharp(buf).flatten({ background: '#ffffff' }).jpeg({ quality }).toBuffer();
    if (out.length < LIMITS.uploadImgBytes) break;
    quality -= 10;
  }
  if (out.length >= LIMITS.uploadImgBytes) {
    out = await sharp(buf).flatten({ background: '#ffffff' }).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 70 }).toBuffer();
  }
  if (out.length >= LIMITS.uploadImgBytes) {
    throw new Error(`图片压缩后仍 ≥ 1MB: ${resolved.value}`);
  }
  return { buffer: out, filename: 'image.jpg', mime: 'image/jpeg' };
}

// ====================== 封面生成 ======================

function wrapText(text, maxCharsPerLine) {
  // 封面标题固定最多两行：优先在标点处均衡断开，没有合适标点则对半切
  const chars = [...String(text).trim()];
  if (chars.length <= maxCharsPerLine) return [chars.join('')];
  let best = null;
  for (let i = 1; i < chars.length - 1; i++) {
    if (/[：，、；。！？,:;!?]/.test(chars[i])) {
      const a = i + 1;
      const b = chars.length - a;
      if (a <= maxCharsPerLine && b <= maxCharsPerLine) {
        const score = Math.abs(a - b);
        if (!best || score < best.score) best = { a, score };
      }
    }
  }
  if (!best) {
    // Fallback: break near the middle but never inside a Latin word/number
    const mid = Math.ceil(chars.length / 2);
    const isAsciiWord = (ch) => /[A-Za-z0-9]/.test(ch || '');
    let cut = mid;
    let bestDist = Infinity;
    for (let i = 1; i < chars.length - 1; i++) {
      const prev = chars[i - 1];
      const cur = chars[i];
      // never split a Latin word/number; also avoid starting a line with punctuation
      if (isAsciiWord(prev) && isAsciiWord(cur)) continue;
      if (/[，。、；：！？）」』】,.;:!?)]/.test(cur)) continue;
      const dist = Math.abs(i - mid);
      if (dist < bestDist) {
        bestDist = dist;
        cut = i;
      }
    }
    return [chars.slice(0, cut).join('').trim(), chars.slice(cut).join('').trim()];
  }
  return [chars.slice(0, best.a).join('').trim(), chars.slice(best.a).join('').trim()];
}

async function generateCover(title, outPath) {
  const W = 900;
  const H = 383;
  // 底部 120px 为安全区：不放任何文字和装饰，标题超出时整体上移
  const SAFE_BOTTOM = 120;
  const MAX_LINES = 2;
  const COVER_TEXT_WIDTH = 788;
  let lines = wrapText(title, 24);
  let longest = Math.max(...lines.map((l) => [...l].length), 1);
  let fontSize = Math.min(44, Math.floor(COVER_TEXT_WIDTH / longest));
  // 两行放不下时逐级缩小字号（下限 26），仍超长则截断加省略号
  const minFont = 26;
  const maxChars = Math.floor(COVER_TEXT_WIDTH / minFont);
  if (longest > maxChars) {
    lines = lines.map((l) => {
      const cs = [...l];
      return cs.length > maxChars ? cs.slice(0, maxChars - 1).join('') + '…' : l;
    });
    longest = Math.max(...lines.map((l) => [...l].length), 1);
  }
  fontSize = Math.max(minFont, Math.min(fontSize, Math.floor(COVER_TEXT_WIDTH / longest)));
  lines = lines.slice(0, MAX_LINES);
  const lineHeight = Math.round(fontSize * 1.36);
  const blockH = (lines.length - 1) * lineHeight;
  const startY = Math.min(212 - blockH, H - SAFE_BOTTOM - Math.round(fontSize * 0.28) - blockH);
  const tspans = lines
    .map(
      (line, i) =>
        `<text x="56" y="${Math.round(startY + i * lineHeight)}" font-size="${fontSize}" font-weight="700" fill="#ffffff" letter-spacing="0.5" font-family="PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, sans-serif">${escapeHtml(line)}</text>`
    )
    .join('');
  // 品牌标识：使用 inig.ai 白色版 logo（深色底），封面只保留品牌与标题，不放博客元素
  const logoPath = path.join(PUBLIC_DIR, 'brand', 'inig-logo-dark.png');
  const logoMeta = await sharp(logoPath).metadata();
  const logoH = 42;
  const logoW = Math.round((logoMeta.width / logoMeta.height) * logoH);
  const logoB64 = fs.readFileSync(logoPath).toString('base64');
  const barY = Math.max(74, Math.round(startY - fontSize - 12));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1220"/>
      <stop offset="58%" stop-color="#14264f"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.82" cy="0.16" r="0.62">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#93c5fd" opacity="0.2"/>
    </pattern>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="590" y="24" width="286" height="210" fill="url(#dots)"/>
  <g opacity="0.9">
    <circle cx="762" cy="126" r="84" fill="none" stroke="#93c5fd" stroke-opacity="0.22" stroke-width="1.5"/>
    <circle cx="762" cy="126" r="54" fill="none" stroke="#bfdbfe" stroke-opacity="0.2" stroke-width="1.5"/>
    <circle cx="762" cy="126" r="22" fill="#3b82f6" fill-opacity="0.35"/>
  </g>
  <text x="854" y="52" text-anchor="end" font-size="12" letter-spacing="3" fill="#93c5fd" opacity="0.8" font-family="SF Mono, Menlo, Consolas, monospace">AI TUTORIAL</text>
  <image x="52" y="24" width="${logoW}" height="${logoH}" preserveAspectRatio="xMinYMin meet" href="data:image/png;base64,${logoB64}"/>
  <rect x="56" y="${barY}" width="38" height="4" rx="2" fill="#60a5fa"/>
  ${tspans}
  <rect x="0" y="${H - SAFE_BOTTOM}" width="${W}" height="${SAFE_BOTTOM}" fill="none"/>
</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  return outPath;
}

// ====================== 微信 API ======================

const ERR_HINTS = {
  '-1': '系统繁忙，稍后重试',
  '40001': 'access_token 无效或 AppSecret 错误，脚本会自动刷新 token 重试一次',
  '40005': '不支持的文件类型：正文图片仅支持 jpg/png（脚本会自动转码）',
  '40007': 'media_id 无效：检查 thumb_media_id 是否上传成功',
  '40009': '图片大小超过限制：正文图片需 < 1MB（脚本会自动压缩）',
  '40013': 'AppID 无效，请检查 .env.wechat 中的 WECHAT_APPID',
  '40125': 'AppSecret 无效，请检查 .env.wechat 中的 WECHAT_APPSECRET',
  '40164': '调用 IP 不在公众号 IP 白名单：到公众号后台「设置与开发 → 基本配置 → IP白名单」加入本机出口 IP',
  '42001': 'access_token 已过期，脚本会自动刷新重试',
  '45009': '接口调用次数超过当日限额',
  '48001': '该接口未授权：账号可能不是已认证服务号，只能做到草稿箱',
  '53503': '该公众号未获得该接口权限（通常为非已认证服务号），只能做到草稿箱，请在公众号后台手动点发布',
};

class WeChatError extends Error {
  constructor(errcode, errmsg, api) {
    const hint = ERR_HINTS[String(errcode)] || '';
    super(`微信接口 ${api} 失败: errcode=${errcode} errmsg=${errmsg}${hint ? `（${hint}）` : ''}`);
    this.errcode = errcode;
    this.errmsg = errmsg;
    this.api = api;
  }
}

async function wxJson(url, options, api) {
  const res = await fetch(url, options);
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`微信接口 ${api} 返回非 JSON (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }
  if (json.errcode && json.errcode !== 0) throw new WeChatError(json.errcode, json.errmsg || '', api);
  return json;
}

function readTokenCache(appid) {
  try {
    const c = JSON.parse(fs.readFileSync(TOKEN_CACHE_FILE, 'utf8'));
    if (c.appid === appid && c.access_token && c.expires_at > Date.now() + 5 * 60 * 1000) {
      return c.access_token;
    }
  } catch {
    /* ignore */
  }
  return null;
}

function writeTokenCache(appid, token, expiresIn) {
  const data = { appid, access_token: token, expires_at: Date.now() + expiresIn * 1000 };
  fs.writeFileSync(TOKEN_CACHE_FILE, JSON.stringify(data), { mode: 0o600 });
  try {
    fs.chmodSync(TOKEN_CACHE_FILE, 0o600);
  } catch {
    /* ignore */
  }
}

async function getStableToken(env, forceRefresh = false) {
  if (!forceRefresh) {
    const cached = readTokenCache(env.appid);
    if (cached) return cached;
  }
  const json = await wxJson(
    `${API}/stable_token`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        grant_type: 'client_credential',
        appid: env.appid,
        secret: env.secret,
        force_refresh: !!forceRefresh,
      }),
    },
    'stable_token'
  );
  if (!json.access_token) throw new Error('stable_token 未返回 access_token');
  writeTokenCache(env.appid, json.access_token, json.expires_in || 7200);
  return json.access_token;
}

async function withToken(env, fn) {
  let token = await getStableToken(env);
  try {
    return await fn(token);
  } catch (e) {
    if (e instanceof WeChatError && [40001, 42001].includes(Number(e.errcode))) {
      token = await getStableToken(env, true);
      return await fn(token);
    }
    throw e;
  }
}

async function uploadBodyImage(token, buffer, filename, mime) {
  const form = new FormData();
  form.append('media', new Blob([buffer], { type: mime }), filename);
  const json = await wxJson(`${API}/media/uploadimg?access_token=${token}`, { method: 'POST', body: form }, 'media/uploadimg');
  if (!json.url) throw new Error('media/uploadimg 未返回 url');
  return json.url;
}

async function uploadCoverMaterial(token, buffer, filename, mime) {
  const form = new FormData();
  form.append('media', new Blob([buffer], { type: mime }), filename);
  const json = await wxJson(`${API}/material/add_material?access_token=${token}&type=image`, { method: 'POST', body: form }, 'material/add_material');
  if (!json.media_id) throw new Error('material/add_material 未返回 media_id');
  return json.media_id;
}

// 正文 GIF 动图：走永久素材上传，保留动画，返回可用于正文的 url
async function uploadBodyGifMaterial(token, buffer, filename, mime) {
  const form = new FormData();
  form.append('media', new Blob([buffer], { type: mime }), filename);
  const json = await wxJson(`${API}/material/add_material?access_token=${token}&type=image`, { method: 'POST', body: form }, 'material/add_material');
  if (!json.url) throw new Error('material/add_material 未返回 url');
  return json.url;
}

async function addDraft(token, article) {
  const payload = {
    articles: [
      {
        title: article.title,
        author: article.author,
        digest: article.digest,
        content: article.content,
        content_source_url: article.contentSourceUrl,
        thumb_media_id: article.thumbMediaId,
        need_open_comment: 0,
        only_fans_can_comment: 0,
      },
    ],
  };
  const json = await wxJson(
    `${API}/draft/add?access_token=${token}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
    'draft/add'
  );
  if (!json.media_id) throw new Error('draft/add 未返回 media_id');
  return json.media_id;
}

async function updateDraft(token, mediaId, article) {
  const payload = {
    media_id: mediaId,
    index: 0,
    articles: {
      title: article.title,
      author: article.author,
      digest: article.digest,
      content: article.content,
      content_source_url: article.contentSourceUrl,
      thumb_media_id: article.thumbMediaId,
      need_open_comment: 0,
      only_fans_can_comment: 0,
    },
  };
  const json = await wxJson(
    `${API}/draft/update?access_token=${token}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) },
    'draft/update'
  );
  if (json.errcode) throw new WeChatError(json.errcode, json.errmsg || 'draft/update 失败', 'draft/update');
  return mediaId;
}

async function submitPublish(token, mediaId) {
  return wxJson(
    `${API}/freepublish/submit?access_token=${token}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ media_id: mediaId }) },
    'freepublish/submit'
  );
}

async function getPublishStatus(token, publishId) {
  return wxJson(
    `${API}/freepublish/get?access_token=${token}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ publish_id: publishId }) },
    'freepublish/get'
  );
}

const PUBLISH_STATUS_TEXT = {
  0: '发布成功',
  1: '发布中',
  2: '原创校验失败',
  3: '常规失败',
  4: '平台审核不通过',
  5: '发布成功后用户删除',
  6: '发布成功后系统封禁',
};

// ====================== 发布记录（幂等） ======================

function readRecords() {
  if (!fs.existsSync(RECORD_FILE)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(RECORD_FILE, 'utf8'));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function findRecord(records, slug) {
  return records.find((r) => r.slug === slug || (r.article && slugFromFile(r.article) === slug));
}

function upsertRecord(record) {
  const records = readRecords();
  const idx = records.findIndex((r) => r.slug === record.slug);
  if (idx >= 0) records[idx] = { ...records[idx], ...record };
  else records.push(record);
  fs.writeFileSync(RECORD_FILE, JSON.stringify(records, null, 2) + '\n');
}

// ====================== 主流程 ======================

async function buildPreview(article, args, env) {
  const images = [];
  const ctx = {
    registerImage(src, alt) {
      const idx = images.length;
      images.push({ src, alt });
      return `__WECHAT_IMG_${idx}__`;
    },
  };

  let html = renderMarkdown(article.body, ctx);

  // 解析并检查图片
  const imageChecks = [];
  for (let i = 0; i < images.length; i++) {
    const img = images[i];
    const info = await inspectImage(img.src, article.file);
    info.alt = img.alt;
    info.token = `__WECHAT_IMG_${i}__`;
    imageChecks.push(info);
  }

  // dry-run 时把占位符替换成可预览地址
  if (args.dryRun) {
    html = html.replace(/__WECHAT_IMG_(\d+)__/g, (m, n) => {
      const info = imageChecks[Number(n)];
      if (!info) return '';
      if (info.kind === 'remote' || info.kind === 'data') return info.path;
      if (info.path && info.path.startsWith(PUBLIC_DIR)) {
        return SITE_URL + '/' + path.relative(PUBLIC_DIR, info.path).split(path.sep).join('/');
      }
      return 'file://' + info.path;
    });
  }

  // 封面
  const coverPath = args.cover
    ? path.resolve(process.cwd(), args.cover)
    : article.cover
      ? path.resolve(ROOT, article.cover.replace(/^\//, ''))
      : null;
  let coverInfo;
  if (coverPath && fs.existsSync(coverPath)) {
    coverInfo = { source: coverPath, generated: false, exists: true };
  } else {
    const tmpCover = path.join('/tmp', `wechat-cover-${article.slug}.png`);
    await generateCover(article.title, tmpCover);
    coverInfo = { source: tmpCover, generated: true, exists: true };
  }

  const rawDigest = article.summary || article.title;
  const digest =
    charLength(rawDigest) <= LIMITS.digestChars
      ? rawDigest
      : truncateChars(rawDigest, LIMITS.digestChars - 1) + '…';
  const author = article.author || env.author || 'inig 博客';

  return { html, imageChecks, coverInfo, digest, author };
}

function printPreviewReport(article, preview, previewPath) {
  const html = preview.html;
  const chars = charLength(html);
  const bytes = Buffer.byteLength(html, 'utf8');
  const hasStyleTag = /<style[\s>]/i.test(html);
  const hasClassAttr = /\sclass=/i.test(html);
  const styleCount = (html.match(/style="/g) || []).length;
  const hasPlaceholder = /__WECHAT_IMG_\d+__/.test(html);
  const badSourceUrl = !!article.contentSourceUrl && !/^https?:\/\/\S+$/i.test(article.contentSourceUrl);

  console.log('\n========== Dry-Run 检查报告 ==========');
  console.log(`文章文件: ${article.filename}`);
  console.log(`slug: ${article.slug}`);
  console.log(`标题: ${article.title}（${charLength(article.title)} 字）`);
  console.log(`作者: ${preview.author}`);
  console.log(`摘要 digest: ${preview.digest}（${charLength(preview.digest)} 字，上限 ${LIMITS.digestChars}）`);
  console.log(`原文链接: ${article.url}`);
  console.log(
    `阅读原文(content_source_url): ${article.contentSourceUrl || '（未设置）'}${badSourceUrl ? ' ❌ 需为 http(s) 链接' : ''}`
  );
  console.log(`预览 HTML: ${previewPath}`);
  console.log(`HTML 字符数: ${chars} / ${LIMITS.contentChars}  ${chars < LIMITS.contentChars ? '✅' : '❌ 超限'}`);
  console.log(`HTML 字节数: ${fmtBytes(bytes)} / 1.00 MB  ${bytes < LIMITS.contentBytes ? '✅' : '❌ 超限'}`);
  console.log(`内联 style 数量: ${styleCount}`);
  console.log(`含 <style> 标签: ${hasStyleTag ? '❌ 是' : '✅ 否'}；含 class 属性: ${hasClassAttr ? '❌ 是' : '✅ 否'}；残留图片占位符: ${hasPlaceholder ? '❌ 是' : '✅ 否'}`);
  console.log(`封面: ${preview.coverInfo.generated ? '自动生成' : '使用指定/文章封面'} -> ${preview.coverInfo.source}`);
  if (preview.imageChecks.length === 0) {
    console.log('正文图片: 0 张');
  } else {
    console.log(`正文图片: ${preview.imageChecks.length} 张`);
    preview.imageChecks.forEach((im, i) => {
      const status = !im.exists ? `❌ ${im.reason}` : im.needsConvert ? `⚠️ 发布时自动转码/压缩（${im.reason}）` : '✅ 可直接上传';
      console.log(`  ${i + 1}. ${im.src} | ${im.format || im.kind} | ${fmtBytes(im.bytes)} | ${im.width || '?'}x${im.height || '?'} | ${status}`);
    });
  }
  const ok = chars < LIMITS.contentChars && bytes < LIMITS.contentBytes && !hasStyleTag && !hasClassAttr && !hasPlaceholder && !badSourceUrl;
  console.log(`结论: ${ok ? '✅ 通过（未调用任何微信接口）' : '❌ 未通过，请检查上述项'}`);
  console.log('======================================\n');
  return ok;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const env = loadEnv();
  const file = args.file || findLatestPost();
  const article = loadArticle(file);
  const slug = article.slug;

  console.log(`📄 文章: ${article.filename}`);
  console.log(`📝 标题: ${article.title}`);

  const preview = await buildPreview(article, args, env);

  if (args.dryRun) {
    const outPath = args.out
      ? path.resolve(process.cwd(), args.out)
      : path.join('/tmp', `wechat-preview-${slug}.html`);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, preview.html);
    const ok = printPreviewReport(article, preview, outPath);
    process.exit(ok ? 0 : 1);
  }

  // ---------- 真实发布 ----------
  if (!env.appid || !env.secret) {
    console.error('❌ 缺少 WECHAT_APPID / WECHAT_APPSECRET。请在 .env.wechat 中配置（参考 .env.wechat.example），或先运行 --dry-run 验证内容。');
    process.exit(2);
  }

  const records = readRecords();
  const existing = findRecord(records, slug);
  if (existing && !args.force && !args.update) {
    const st = existing.status;
    if (st === 'draft_created' || st === 'draft_only' || st === 'published' || st === 'publishing') {
      console.log(`⏭️  该文章已有记录（status=${st}, media_id=${existing.media_id || '-'}, publish_id=${existing.publish_id || '-'}），跳过。使用 --force 可强制重新创建草稿。`);
      if (st === 'draft_only' || st === 'draft_created') {
        console.log('👉 请在公众号后台「草稿箱」找到该草稿并手动点击「发布」。');
      }
      return;
    }
  }

  const record = {
    slug,
    article: article.filename,
    title: article.title,
    url: article.url,
    status: 'failed',
    updated_at: new Date().toISOString(),
  };

  try {
    console.log('🔑 获取稳定版 access_token...');
    const token = await withToken(env, async () => null); // 预热并校验凭据
    console.log('✅ access_token 获取成功');

    // 1. 正文图片
    const finalHtml = await withToken(env, async (token) => {
      let html = preview.html;
      for (let i = 0; i < preview.imageChecks.length; i++) {
        const im = preview.imageChecks[i];
        console.log(`🖼️  上传正文图片 ${i + 1}/${preview.imageChecks.length}: ${im.src}`);
        const prepared = await prepareImageBuffer(im.src, article.file);
        const url =
          prepared.mime === 'image/gif'
            ? await uploadBodyGifMaterial(token, prepared.buffer, prepared.filename, prepared.mime)
            : await uploadBodyImage(token, prepared.buffer, prepared.filename, prepared.mime);
        html = html.replaceAll(im.token, url);
      }
      return html;
    });
    console.log(`✅ 正文图片处理完成（${preview.imageChecks.length} 张）`);

    const chars = charLength(finalHtml);
    const bytes = Buffer.byteLength(finalHtml, 'utf8');
    if (chars >= LIMITS.contentChars || bytes >= LIMITS.contentBytes) {
      throw new Error(`正文 HTML 超限：${chars} 字符 / ${fmtBytes(bytes)}（上限 20000 字符 / 1MB）`);
    }

    // 2. 封面
    console.log(`🖼️  上传封面: ${preview.coverInfo.source}${preview.coverInfo.generated ? '（自动生成）' : ''}`);
    const thumbMediaId = await withToken(env, async (token) => {
      const buf = fs.readFileSync(preview.coverInfo.source);
      const meta = await sharp(buf).metadata();
      if (buf.length > 10 * 1024 * 1024) throw new Error('封面图超过 10MB');
      const mime = meta.format === 'png' ? 'image/png' : 'image/jpeg';
      return uploadCoverMaterial(token, buf, path.basename(preview.coverInfo.source), mime);
    });
    console.log(`✅ 封面上传成功 thumb_media_id=${thumbMediaId}`);

    // 3. 草稿
    const draftPayload = {
      title: article.title,
      author: preview.author,
      digest: preview.digest,
      content: finalHtml,
      contentSourceUrl: article.contentSourceUrl ?? '',
      thumbMediaId,
    };
    let mediaId;
    if (args.update && existing && existing.media_id) {
      console.log(`📝 覆盖已有草稿 media_id=${existing.media_id}...`);
      mediaId = await withToken(env, (token) => updateDraft(token, existing.media_id, draftPayload));
      console.log(`✅ 草稿已覆盖 media_id=${mediaId}`);
    } else {
      console.log('📝 创建草稿...');
      mediaId = await withToken(env, (token) => addDraft(token, draftPayload));
      console.log(`✅ 草稿创建成功 media_id=${mediaId}`);
    }

    Object.assign(record, {
      media_id: mediaId,
      thumb_media_id: thumbMediaId,
      content_source_url: article.contentSourceUrl || '',
      status: 'draft_created',
      created_at: record.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
      error: undefined,
    });

    // 4. 发布
    const skipPublish =
      args.draftOnly || env.draftOnly || ['subscription', 'unverified', 'personal', 'draft'].includes(env.accountType);

    if (skipPublish) {
      record.status = 'draft_only';
      upsertRecord(record);
      console.log('\n📋 已按要求只做到草稿箱。');
      console.log(`   media_id: ${mediaId}`);
      console.log('👉 请在公众号后台「草稿箱」找到《' + article.title + '》并手动点击「发布」。');
      return;
    }

    console.log('🚀 提交发布 freepublish/submit...');
    try {
      const submit = await withToken(env, (token) => submitPublish(token, mediaId));
      const publishId = submit.publish_id;
      console.log(`✅ 已提交发布 publish_id=${publishId}`);
      record.publish_id = publishId;
      record.status = 'publishing';
      upsertRecord(record);

      // 轮询发布结果
      let status = null;
      for (let i = 0; i < 12; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const info = await withToken(env, (token) => getPublishStatus(token, publishId));
        status = info.publish_status;
        const label = PUBLISH_STATUS_TEXT[status] ?? `未知状态(${status})`;
        console.log(`⏳ 发布状态: ${status} ${label}${info.fail_idx?.length ? ` fail_idx=${JSON.stringify(info.fail_idx)}` : ''}`);
        if (status !== 1) break;
      }
      if (status === 0) {
        record.status = 'published';
        record.published_at = new Date().toISOString();
        console.log(`🎉 发布成功 publish_id=${publishId}`);
      } else {
        record.status = 'publish_failed';
        record.error = `publish_status=${status} ${PUBLISH_STATUS_TEXT[status] ?? ''}`;
        console.log(`❌ 发布未成功: ${record.error}（草稿 media_id=${mediaId} 仍在草稿箱，可在后台处理）`);
      }
      record.updated_at = new Date().toISOString();
      upsertRecord(record);
    } catch (e) {
      if (e instanceof WeChatError && ['48001', '53503'].includes(String(e.errcode))) {
        record.status = 'draft_only';
        record.note = `freepublish/submit 无权限: errcode=${e.errcode} ${e.errmsg}`;
        record.updated_at = new Date().toISOString();
        upsertRecord(record);
        console.log(`\n⚠️  当前账号没有发布接口权限（errcode=${e.errcode}: ${e.errmsg}），通常不是已认证服务号。`);
        console.log('📋 已完成到草稿箱。');
        console.log(`   media_id: ${mediaId}`);
        console.log('👉 请在公众号后台「草稿箱」找到《' + article.title + '》并手动点击「发布」。');
        return;
      }
      throw e;
    }
  } catch (e) {
    record.status = 'failed';
    record.error = e instanceof WeChatError ? `errcode=${e.errcode} errmsg=${e.errmsg} (${e.api})` : e.message;
    record.updated_at = new Date().toISOString();
    upsertRecord(record);
    console.error(`❌ 发布失败: ${record.error}`);
    if (e instanceof WeChatError && String(e.errcode) === '40164') {
      console.error('👉 处理：公众号后台「设置与开发 → 基本配置 → IP白名单」加入本机出口 IP 后重试。');
    }
    process.exit(1);
  }
}

main().catch((e) => {
  console.error('❌ 脚本异常:', e.message);
  process.exit(1);
});
