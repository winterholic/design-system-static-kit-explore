#!/usr/bin/env node
// 후보 렌더를 실제 브라우저로 열어 미리보기 이미지와 점검 수치를 만든다(손으로 만든 이미지 없음).
// 사용: node scripts/flagship-candidates/capture.mjs [--shots <증거 폴더>]
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
import {chromium} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const base = path.join(root, 'exhibits/flagship-candidates');
const si = process.argv.indexOf('--shots'), shots = si < 0 ? null : path.resolve(process.argv[si + 1]);
const SIZES = {1440: {height: 900}, 768: {height: 1024}, 390: {height: 844}};
const finals = fs.readdirSync(base).filter(n => fs.existsSync(path.join(base, n, 'provenance.json')));
const browser = await chromium.launch(), report = {};
for (const id of finals) {
  const file = 'file://' + path.join(base, id, 'index.html'); report[id] = {};
  for (const [w, {height}] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({viewport: {width: +w, height}}), page = await ctx.newPage(), errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
    await page.goto(file, {waitUntil: 'load'}); await page.waitForTimeout(300);
    const m = await page.evaluate(() => ({scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth, height: document.documentElement.scrollHeight, images: [...document.images].filter(i => !i.complete || !i.naturalWidth).length}));
    report[id][w] = {...m, overflowX: m.scrollWidth > m.clientWidth, consoleErrors: errors.length};
    const full = await page.screenshot({fullPage: true, type: 'jpeg', quality: 82}), view = await page.screenshot({type: 'jpeg', quality: 86});
    if (w === '1440' || w === '390') { const n = w === '1440' ? 'desktop' : 'mobile'; fs.writeFileSync(path.join(base, id, `preview-${n}-full.jpg`), full); fs.writeFileSync(path.join(base, id, `preview-${n}-view.jpg`), view); }
    if (shots) { fs.mkdirSync(shots, {recursive: true}); fs.writeFileSync(path.join(shots, `${id}-${w}-full.jpg`), full); fs.writeFileSync(path.join(shots, `${id}-${w}-view.jpg`), view); }
    if (w === '1440') {
      const axe = await new AxeBuilder({page}).analyze();
      report[id].axe = {violations: axe.violations.map(v => ({id: v.id, impact: v.impact, nodes: v.nodes.length})), passes: axe.passes.length};
      // 키보드: Tab 12번 동안 초점이 움직이는 서로 다른 요소 수
      const seen = new Set(); for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); seen.add(await page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + ':' + (a.textContent || '').trim().slice(0, 20) : ''; })); }
      report[id].tabStops = seen.size;
      const sort = await page.$('th[aria-sort], [aria-sort]'); report[id].hasSortHeader = !!sort;
    }
    await ctx.close();
  }
}
// 대안 썸네일(실제 렌더의 첫 화면)
const altDir = path.join(base, 'alternatives');
if (fs.existsSync(altDir)) for (const id of fs.readdirSync(altDir).filter(n => fs.existsSync(path.join(altDir, n, 'index.html')))) {
  const page = await browser.newPage({viewport: {width: 1440, height: 900}}); await page.goto('file://' + path.join(altDir, id, 'index.html')); await page.waitForTimeout(300);
  fs.writeFileSync(path.join(altDir, id, 'thumb.jpg'), await page.screenshot({type: 'jpeg', quality: 70})); await page.close();
}
await browser.close();
fs.writeFileSync(path.join(base, 'browser-report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report));
