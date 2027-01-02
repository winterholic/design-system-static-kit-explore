#!/usr/bin/env node
// 모바일 중심·세로형 fixture 의 390x844 첫 화면 견본을 실제 브라우저로 찍어 webp 로 굳힌다(개발 기계용, 결과를 커밋한다).
// 사용: (운영 빌드를 띄운 뒤) node --experimental-strip-types scripts/fixture-mobile/produce.mjs http://127.0.0.1:4501 [--force]
// 입력 digest(렌더 문서 sha256 + 뷰포트)가 manifest 와 같으면 다시 찍지 않는다. 빌드는 이 파일들을 복사만 한다.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test'; import sharp from 'sharp';
import {VIEWPORT, inputDigest, narrowDesignIds, renderPathOf} from './lib.mjs';
const base = process.argv[2]; if (!base?.startsWith('http://127.0.0.1:')) { console.error('첫 인자는 http://127.0.0.1:<포트> 여야 합니다.'); process.exit(2); }
const force = process.argv.includes('--force');
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../exhibits/fixture-mobile');
const manifestPath = path.join(dir, 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {schema: 'fixture-mobile/1', viewport: VIEWPORT, items: {}};
manifest.viewport = VIEWPORT;
const ids = narrowDesignIds();
const browser = await chromium.launch({headless: true});
const ctx = await browser.newContext({viewport: VIEWPORT, deviceScaleFactor: 1});
let made = 0, kept = 0;
for (const id of ids) {
  const url = base + renderPathOf(id);
  const res = await fetch(url); if (!res.ok) throw new Error(`${url} ${res.status}`);
  const digest = inputDigest(await res.text());
  const file = path.join(dir, `${id}.webp`);
  if (!force && manifest.items[id]?.inputDigest === digest && fs.existsSync(file)) { kept++; continue; }
  const page = await ctx.newPage();
  await page.goto(url, {waitUntil: 'networkidle'}); await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({type: 'png'}); await page.close();
  const webp = await sharp(png).webp({quality: 82, effort: 6, smartSubsample: true}).toBuffer();
  fs.writeFileSync(file, webp);
  manifest.items[id] = {inputDigest: digest, bytes: webp.length};
  made++; console.log(`+ ${id} ${webp.length}B`);
}
for (const id of Object.keys(manifest.items)) if (!ids.includes(id)) { delete manifest.items[id]; fs.rmSync(path.join(dir, `${id}.webp`), {force: true}); }
manifest.items = Object.fromEntries(Object.entries(manifest.items).sort(([a], [b]) => a.localeCompare(b)));
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 1) + '\n');
await browser.close();
console.log(`끝: 새로 ${made}, 유지 ${kept}, 전체 ${ids.length}`);
