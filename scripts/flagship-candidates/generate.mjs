#!/usr/bin/env node
// 후보 재생성: 같은 입력 -> 같은 outputDigest. 사용: node scripts/flagship-candidates/generate.mjs [--core <패키지 디렉터리>] [--out exhibits/flagship-candidates] [--verify] [--alternatives]
// Core는 ./compose 진입점이 있는 main(2.1.0)의 npm pack 결과를 푼 폴더다. 기본: node_modules/@winterholic/design-system-static-kit(vendor/core.tgz를 설치한 것).
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import {fileURLToPath, pathToFileURL} from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const arg = (n, d) => { const i = process.argv.indexOf(n); return i < 0 ? d : process.argv[i + 1]; };
const core = path.resolve(arg('--core', path.join(root, 'node_modules/@winterholic/design-system-static-kit')));
const out = path.resolve(arg('--out', path.join(root, 'exhibits/flagship-candidates')));
const {runVertical, checkCompose} = await import(pathToFileURL(path.join(core, 'src/discovery/compose.mjs')).href);
const {FINALS, ALTERNATIVES} = await import('./candidates.mjs');
const corePkg = JSON.parse(fs.readFileSync(path.join(core, 'package.json'), 'utf8'));

async function build(args) {
  const check = await checkCompose(args);
  const r = await runVertical(args);
  if (!r.ok) throw new Error(`compose 거부(${r.stage}): ${JSON.stringify(r.errors).slice(0, 800)}`);
  return {check, r};
}
const sha = t => crypto.createHash('sha256').update(t).digest('hex');
const write = (p, t) => { fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, t); };

const summary = [];
for (const c of FINALS) {
  const {check, r} = await build(c.args), p = r.provenance;
  const dir = path.join(out, c.id);
  write(path.join(dir, 'index.html'), r.files['index.html']);
  write(path.join(dir, 'blueprint.json'), r.files['blueprint.json']);
  write(path.join(dir, 'compile-manifest.json'), r.files['compile-manifest.json']);
  write(path.join(dir, 'provenance.json'), JSON.stringify(p, null, 2) + '\n');
  write(path.join(dir, 'input.json'), JSON.stringify({task: c.task, args: c.args, core: {version: corePkg.version}}, null, 2) + '\n');
  summary.push({id: c.id, outputDigest: p.outputDigest, verdict: check.verdict, quality: p.quality.grade + ' ' + p.quality.score, picks: p.picks.map(x => x.ref)});
  console.log(c.id, p.outputDigest, check.verdict, p.quality.grade, p.quality.score);
}
if (process.argv.includes('--alternatives')) {
  const alts = [];
  for (const a of ALTERNATIVES) {
    const {r} = await build(a.args), p = r.provenance;
    write(path.join(out, 'alternatives', a.id, 'index.html'), r.files['index.html']);
    alts.push({id: a.id, of: a.of, note: a.note, picks: p.picks.map(x => x.ref.id), outputDigest: p.outputDigest, quality: p.quality.grade + ' ' + p.quality.score});
    console.log(a.id, p.outputDigest);
  }
  write(path.join(out, 'alternatives.json'), JSON.stringify(alts, null, 2) + '\n');
}
write(path.join(out, 'digests.json'), JSON.stringify({core: {version: corePkg.version, sourceCommit: process.env.CORE_COMMIT ?? null}, candidates: summary}, null, 2) + '\n');
if (process.argv.includes('--verify')) {
  // 같은 입력으로 한 번 더 조립해 digest 일치 확인(파일 쓰기 없음).
  let bad = 0;
  for (const c of FINALS) { const {r} = await build(c.args); const first = summary.find(s => s.id === c.id); const same = r.provenance.outputDigest === first.outputDigest; if (!same) bad++; console.log('verify', c.id, same ? '일치' : '불일치'); }
  process.exit(bad ? 1 : 0);
}
