#!/usr/bin/env node
// 실제 브라우저 캡처(preview-*.jpg, capture.mjs 산출물)에서 목록·상세용 webp 를 파생한다. 새로 그리거나 다시 찍지 않고 같은 픽셀을 다시 인코딩할 뿐이다.
// 개발 기계에서 돌려 결과(preview-*.webp)를 커밋한다. 빌드는 복사만 한다. 사용: node scripts/flagship-candidates/derive-previews.mjs [--check]
// sharp 는 Next 가 끌어오는 선택 의존성이라 package.json 에 올리지 않았다. 없으면 실패하고 설치 방법을 말한다.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../exhibits/flagship-candidates');
let sharp; try { sharp = (await import('sharp')).default; } catch { console.error('sharp 를 불러오지 못했습니다(npm ci 후 node_modules/sharp 가 있어야 합니다).'); process.exit(2); }
const JOBS = [
  // [원본 jpg, 출력 webp, 출력 폭(없으면 원본 폭)]
  ['desktop-view', 'desktop-view', null],
  ['desktop-view', 'desktop-view-720', 720],
  ['desktop-full', 'desktop-full', null],
  ['mobile-view', 'mobile-view', null],
  ['mobile-full', 'mobile-full', null],
];
const check = process.argv.includes('--check');
let changed = 0;
for (const id of fs.readdirSync(root).filter(n => fs.existsSync(path.join(root, n, 'record.json'))).sort()) {
  for (const [from, to, width] of JOBS) {
    const src = path.join(root, id, `preview-${from}.jpg`), dst = path.join(root, id, `preview-${to}.webp`);
    let img = sharp(src); if (width) img = img.resize({width});
    // quality 82·smartSubsample: 글자 가장자리의 색 번짐을 줄인다(작은 글자가 많은 화면이라).
    const bytes = await img.webp({quality: 82, effort: 6, smartSubsample: true}).toBuffer();
    const meta = await sharp(bytes).metadata();
    const same = fs.existsSync(dst) && Buffer.compare(fs.readFileSync(dst), bytes) === 0;
    if (!same) { changed++; if (!check) fs.writeFileSync(dst, bytes); }
    console.log(`${same ? '=' : check ? '!' : '+'} ${id}/preview-${to}.webp ${meta.width}x${meta.height} ${bytes.length}B (jpg ${fs.statSync(src).size}B)`);
  }
}
if (check && changed) { console.error(`${changed}개가 원본 jpg 와 다릅니다. derive-previews.mjs 를 실행하세요.`); process.exit(1); }
