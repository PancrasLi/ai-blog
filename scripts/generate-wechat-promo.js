#!/usr/bin/env node
/**
 * 生成公众号文末「腾讯云国际站」推广图（inig.ai 品牌风格，深色底 + 白色 logo）。
 *
 * 用法：
 *   node scripts/generate-wechat-promo.js [--out <png 路径>] [--title <主标题>] [--sub <副标题>] [--cta <按钮文案>] [--url <展示网址>]
 *
 * 默认输出 900x460 PNG（正文图片 < 1MB），可读性按 351px 手机宽度校对（字号 ≥ 24px）。
 * 推广链接本身不可在图片里点击，公众号端由草稿的「阅读原文」(content_source_url) 承接。
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOGO_PATH = path.join(ROOT, 'public', 'brand', 'inig-logo-dark.png');

// 与站点 tencent-cloud-ad.tsx / docs/wechat-publish.md 第 6 节一致的推广文案
export const PROMO = {
  tag: '推广',
  title: '腾讯云国际站 · 全站云产品大促',
  sub1: '轻量服务器 · 对象存储 · 智能体开发平台',
  sub2: '多款福利一站购齐',
  cta: '点击「阅读原文」查看活动',
  url: 'https://curl.qcloud.com/GY8iVWat',
  link: 'https://curl.qcloud.com/GY8iVWat',
  alt: '推广｜腾讯云国际站 · 全站云产品大促',
};

function parseArgs(argv) {
  const args = { out: null, title: PROMO.title, sub: PROMO.sub1, sub2: PROMO.sub2, cta: PROMO.cta, url: PROMO.url };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out') args.out = argv[++i];
    else if (a === '--title') args.title = argv[++i];
    else if (a === '--sub') args.sub = argv[++i];
    else if (a === '--sub2') args.sub2 = argv[++i];
    else if (a === '--cta') args.cta = argv[++i];
    else if (a === '--url') args.url = argv[++i];
    else if (a === '--help' || a === '-h') {
      console.log('用法: node scripts/generate-wechat-promo.js [--out <png>] [--title ...] [--sub ...] [--sub2 ...] [--cta ...] [--url ...]');
      process.exit(0);
    } else {
      console.error(`未知参数: ${a}`);
      process.exit(2);
    }
  }
  return args;
}

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export async function generatePromo(opts = {}) {
  const o = { ...PROMO, ...opts };
  const W = 900;
  const H = 460;
  const FONT = 'PingFang SC, Hiragino Sans GB, Microsoft YaHei, Noto Sans CJK SC, sans-serif';
  const MONO = 'SF Mono, Menlo, Consolas, monospace';

  // 品牌 logo（白色版，深色底）
  const logoMeta = await sharp(LOGO_PATH).metadata();
  const logoH = 42;
  const logoW = Math.round((logoMeta.width / logoMeta.height) * logoH);
  const logoB64 = fs.readFileSync(LOGO_PATH).toString('base64');

  // 主标题按宽度自适应字号（上限 48，下限 36），给右上角装饰留出安全距离
  const titleChars = [...o.title].length;
  const titleSize = Math.max(36, Math.min(48, Math.floor(760 / Math.max(titleChars * 0.96, 1))));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0b1220"/>
      <stop offset="58%" stop-color="#14264f"/>
      <stop offset="100%" stop-color="#1d4ed8"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.86" cy="0.12" r="0.6">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.1" fill="#93c5fd" opacity="0.2"/>
    </pattern>
    <linearGradient id="cta" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#2563eb"/>
      <stop offset="100%" stop-color="#3b82f6"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="600" y="20" width="280" height="230" fill="url(#dots)"/>
  <g opacity="0.9">
    <circle cx="806" cy="138" r="76" fill="none" stroke="#93c5fd" stroke-opacity="0.22" stroke-width="1.5"/>
    <circle cx="806" cy="138" r="48" fill="none" stroke="#bfdbfe" stroke-opacity="0.2" stroke-width="1.5"/>
    <circle cx="806" cy="138" r="20" fill="#3b82f6" fill-opacity="0.35"/>
  </g>
  <image x="52" y="26" width="${logoW}" height="${logoH}" preserveAspectRatio="xMinYMin meet" href="data:image/png;base64,${logoB64}"/>
  <g>
    <rect x="790" y="30" width="62" height="30" rx="15" fill="#1d4ed8" fill-opacity="0.55" stroke="#93c5fd" stroke-opacity="0.6" stroke-width="1.2"/>
    <text x="821" y="50" text-anchor="middle" font-size="16" font-weight="700" letter-spacing="2" fill="#dbeafe" font-family="${FONT}">${escapeXml(o.tag)}</text>
  </g>
  <rect x="56" y="124" width="38" height="4" rx="2" fill="#60a5fa"/>
  <text x="56" y="190" font-size="${titleSize}" font-weight="700" fill="#ffffff" letter-spacing="0.5" font-family="${FONT}">${escapeXml(o.title)}</text>
  <text x="56" y="256" font-size="32" font-weight="500" fill="#cbd5e1" font-family="${FONT}">${escapeXml(o.sub)}</text>
  <text x="56" y="302" font-size="32" font-weight="500" fill="#cbd5e1" font-family="${FONT}">${escapeXml(o.sub2)}</text>
  <g>
    <rect x="56" y="348" width="400" height="62" rx="31" fill="url(#cta)"/>
    <text x="256" y="388" text-anchor="middle" font-size="28" font-weight="700" fill="#ffffff" font-family="${FONT}">${escapeXml(o.cta)} →</text>
  </g>
  <text x="486" y="387" font-size="24" font-weight="500" fill="#93c5fd" font-family="${MONO}">${escapeXml(o.url.replace(/^https?:\/\//, ''))}</text>
</svg>`;

  const outPath = opts.out
    ? path.resolve(process.cwd(), opts.out)
    : path.join(ROOT, '.wechat-drafts', `wechat-promo-${new Date().toISOString().slice(0, 10)}.png`);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath);
  const stat = fs.statSync(outPath);
  return { outPath, bytes: stat.size, width: W, height: H };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = parseArgs(process.argv.slice(2));
  generatePromo(args)
    .then((r) => {
      console.log(`✅ 推广图已生成: ${r.outPath}（${r.width}x${r.height}，${(r.bytes / 1024).toFixed(1)} KB）`);
    })
    .catch((e) => {
      console.error('❌ 生成失败:', e.message);
      process.exit(1);
    });
}
