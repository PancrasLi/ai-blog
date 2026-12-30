#!/usr/bin/env node
/**
 * 新年专属封面模板（公众号 900×383）
 * 适用日期：2026-12-30 至 2027-01-03 的公众号文章；期间每天新文章都用这一套，
 * 只需换主标题与日期（每天生成一张，上传 material 后作为 thumb_media_id）。
 *
 * 设计：红金渐变底 + 左上品牌 logo「inig ai」（白字 + 蓝色 ai，与日常封面完全一致，不改色）+ 右上金色「新年」小印章与稀疏金色 ✦、
 *       右侧一个细金圆；左侧金色短线 + 大号短标题（约 ≤8 字）+ 小日期。
 *       文字少、留白干净，无「元旦特辑」类花字，无「福」字和大段文案。
 *
 * 用法：
 *   node scripts/wechat-cover-newyear.mjs --title "AI 圈四件热事" --date 2026-12-30 \
 *        --out .wechat-drafts/wechat-cover-2026-12-30-newyear.png
 *   --title  主标题（建议 ≤8 字；超过 8 字自动缩小字号，超过 12 字会提示）
 *   --date   文章日期 YYYY-MM-DD（显示为 2026.12.30；默认今天，北京时间）
 *   --out    输出 PNG 路径（默认 .wechat-drafts/wechat-cover-<date>-newyear.png）
 *
 * 生成后上传：
 *   material/add_material?type=image 取 media_id → draft/add 的 thumb_media_id
 *   或 draft/update 更新已有草稿的 thumb_media_id（media_id 不变）。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const W = 900, H = 383;
const FONT = 'PingFang SC, Hiragino Sans GB, Helvetica Neue, Arial, sans-serif';

const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a.startsWith('--')) args[a.slice(2)] = process.argv[i + 1]?.startsWith('--') ? true : process.argv[++i];
}
const title = String(args.title || '').trim();
if (!title) {
  console.error('缺少 --title，例如：node scripts/wechat-cover-newyear.mjs --title "AI 圈四件热事" --date 2026-12-30');
  process.exit(1);
}
const bjToday = new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
const date = String(args.date || bjToday);
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  console.error('--date 需为 YYYY-MM-DD');
  process.exit(1);
}
const dateText = date.replace(/-/g, '.');
const out = path.resolve(ROOT, args.out || `.wechat-drafts/wechat-cover-${date}-newyear.png`);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const len = [...title].length;
if (len > 12) console.warn(`提示：标题 ${len} 字偏长，建议压到 8 字左右`);
const size = len <= 8 ? 64 : len <= 10 ? 56 : len <= 12 ? 48 : 40;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c21f1f"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient>
</defs>
<rect width="${W}" height="${H}" fill="url(#bg)"/>
<circle cx="812" cy="70" r="150" fill="none" stroke="#fcd34d" stroke-opacity="0.22" stroke-width="1.5"/>
<circle cx="812" cy="70" r="52" fill="none" stroke="#fcd34d" stroke-opacity="0.35" stroke-width="1.5"/>
<text x="806" y="300" font-family="${FONT}" font-size="16" fill="#fcd34d" opacity="0.55">✦</text>
<text x="852" y="262" font-family="${FONT}" font-size="11" fill="#fcd34d" opacity="0.45">✦</text>
<text x="770" y="338" font-family="${FONT}" font-size="10" fill="#fcd34d" opacity="0.4">✦</text>
<rect x="764" y="34" width="92" height="34" rx="17" fill="none" stroke="#fcd34d" stroke-opacity="0.7" stroke-width="1.5"/>
<text x="810" y="57" text-anchor="middle" font-family="${FONT}" font-size="16" fill="#fcd34d" letter-spacing="2">新年</text>
<text x="48" y="44" font-family="${FONT}" font-size="26" font-weight="700" fill="#ffffff">inig <tspan fill="#3b82f6">ai</tspan></text>
<rect x="48" y="176" width="44" height="5" rx="2.5" fill="#fcd34d"/>
<text x="48" y="${176 + 22 + size}" font-family="${FONT}" font-size="${size}" font-weight="700" fill="#fff7d6">${esc(title)}</text>
<text x="48" y="${176 + 22 + size + 48}" font-family="${FONT}" font-size="20" fill="#fecaca" letter-spacing="3">${dateText}</text>
</svg>`;

fs.mkdirSync(path.dirname(out), { recursive: true });
await sharp(Buffer.from(svg)).png().toFile(out);
console.log('cover written:', out, `(${len} 字标题, ${size}px, ${dateText})`);
