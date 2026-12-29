#!/usr/bin/env node
// Explore 흐름 점검: 목록 -> 후보 카드 -> 상세 -> 미리보기 폭 전환, 1440·390. 사용: node explore-flow.mjs <origin> <shots 폴더>
import fs from 'node:fs'; import path from 'node:path';
import {chromium} from '@playwright/test';
const [,, origin = 'http://localhost:3603', shots = '/tmp/explore-shots'] = process.argv;
fs.mkdirSync(shots, {recursive: true});
const b = await chromium.launch(), out = [];
for (const w of [1440, 390]) {
  const ctx = await b.newContext({viewport: {width: w, height: w === 390 ? 844 : 900}}), p = await ctx.newPage(), errs = [], bad = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e))); p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
  await p.goto(origin + '/explore', {waitUntil: 'networkidle'});
  const state = await p.locator('[data-testid=flagship-state]').innerText();
  const cards = await p.locator('[data-testid=flagship-state] [data-exhibit]').count();
  await p.screenshot({path: path.join(shots, `flow-${w}-1-list.png`)});
  await p.locator('[data-exhibit=northline-architecture] a').first().click(); await p.waitForURL('**/explore/exhibits/northline-architecture');
  await p.waitForLoadState('networkidle'); await p.waitForTimeout(500);
  const status = await p.locator('[data-testid=exhibit-status]').innerText();
  await p.screenshot({path: path.join(shots, `flow-${w}-2-detail-top.png`)});
  const frame = p.frameLocator('iframe').first(); const frameTitle = await frame.locator('body').innerText().then(t => t.slice(0, 40)).catch(() => 'iframe 읽기 실패');
  await p.getByRole('button', {name: /모바일/}).click(); await p.waitForTimeout(500);
  await p.locator('iframe').first().scrollIntoViewIfNeeded(); await p.screenshot({path: path.join(shots, `flow-${w}-3-preview-mobile.png`)});
  await p.screenshot({path: path.join(shots, `flow-${w}-4-detail-full.png`), fullPage: true});
  const ov = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  // 두 번째 후보도 열어 본다
  await p.goto(origin + '/explore/exhibits/meridian-risk-terminal', {waitUntil: 'networkidle'});
  await p.screenshot({path: path.join(shots, `flow-${w}-5-meridian-detail-top.png`)});
  const ov2 = await p.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  const imgs = await p.evaluate(() => [...document.images].filter(i => i.loading !== 'lazy' && (!i.complete || !i.naturalWidth)).length);
  out.push({w, state: state.replace(/\s+/g, ' ').slice(0, 120), cards, status, frameTitle, overflowNorthline: ov, overflowMeridian: ov2, brokenImages: imgs, consoleErrors: errs.length, errors: errs.slice(0, 3), badResponses: bad.slice(0, 5)});
  await ctx.close();
}
await b.close(); console.log(JSON.stringify(out, null, 1));
