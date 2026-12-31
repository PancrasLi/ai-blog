#!/usr/bin/env node
/**
 * 「2027 新年祝贺」公众号封面（900×383）
 * 底图：scripts/assets/wechat-cover-newyear-base.jpg（@生图助手 生成的横版红金底图，不含文字/logo）
 * 叠加：官方 logo 原图 public/brand/inig-logo-dark.png（原样嵌入，不改色、不用字体拼写）
 *       + 大号金色「2027」+「新年快乐」+ 一行小字祝福
 *
 * 用法：
 *   node scripts/wechat-cover-2027-greeting.mjs [--out .wechat-drafts/wechat-cover-2026-12-31-newyear-2027.png]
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
const base = path.resolve(ROOT, String(args.base || 'scripts/assets/wechat-cover-newyear-base.jpg'));
const out = path.resolve(ROOT, String(args.out || '.wechat-drafts/wechat-cover-2026-12-31-newyear-2027.png'));
if (!fs.existsSync(base)) {
  console.error(`底图不存在: ${base}`);
  process.exit(1);
}

// 品牌 logo：与日常封面/新年模板同一张官方 PNG，原样嵌入
const LOGO_PATH = path.join(ROOT, 'public', 'brand', 'inig-logo-dark.png');
const logoMeta = await sharp(LOGO_PATH).metadata();
const logoH = 42;
const logoW = Math.round((logoMeta.width / logoMeta.height) * logoH);
const logoB64 = fs.readFileSync(LOGO_PATH).toString('base64');
const logoTag = `<image x="52" y="24" width="${logoW}" height="${logoH}" preserveAspectRatio="xMinYMin meet" href="data:image/png;base64,${logoB64}"/>`;

const overlaySvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<defs>
  <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff3c4"/>
    <stop offset="0.45" stop-color="#fcd34d"/>
    <stop offset="1" stop-color="#f59e0b"/>
  </linearGradient>
</defs>
${logoTag}
<rect x="48" y="112" width="44" height="5" rx="2.5" fill="#fcd34d"/>
<text x="48" y="244" font-family="${FONT}" font-size="128" font-weight="800" letter-spacing="2" fill="#5b1010" opacity="0.55">2027</text>
<text x="48" y="240" font-family="${FONT}" font-size="128" font-weight="800" letter-spacing="2" fill="url(#gold)">2027</text>
<text x="52" y="306" font-family="${FONT}" font-size="52" font-weight="700" letter-spacing="10" fill="#fff7d6">新年快乐</text>
<text x="52" y="348" font-family="${FONT}" font-size="17" fill="#fcd34d" letter-spacing="3">HAPPY NEW YEAR  ·  元旦快乐  ·  万事顺遂</text>
</svg>`;

fs.mkdirSync(path.dirname(out), { recursive: true });
const bg = await sharp(base).resize(W, H, { fit: 'cover', position: 'centre' }).toBuffer();
await sharp(bg).composite([{ input: Buffer.from(overlaySvg) }]).png().toFile(out);
console.log('cover written:', out);
