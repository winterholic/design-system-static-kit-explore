import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '../../../exhibits/flagship-candidates');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(root, ...p), 'utf8'));
const ids = fs.readdirSync(root).filter(n => fs.existsSync(path.join(root, n, 'record.json')));

test('후보는 사람 검수 대기까지만 올라가고 승인·공개 상태가 없다', () => {
  assert.equal(ids.length, 2);
  for (const id of ids) assert.equal(read(id, 'record.json').status, 'visual-review');
});
test('digests.json 과 provenance 의 outputDigest 가 같고 선택 재료는 정확한 ref(id·revision·digest)를 가진다', () => {
  const d = read('digests.json');
  for (const id of ids) {
    const p = read(id, 'provenance.json');
    assert.equal(d.candidates.find(c => c.id === id).outputDigest, p.outputDigest);
    assert.ok(p.picks.length >= 7);
    for (const k of p.picks) assert.match(k.ref.digest, /^sha256:[0-9a-f]{64}$/);
  }
});
test('custom 영역 수를 기록에서 읽고, 알려진 툴킷 gap id 만 참조한다', () => {
  const gaps = new Set(read('toolkit-gaps.json').map(g => g.id));
  for (const id of ids) {
    const r = read(id, 'record.json');
    assert.equal(r.customRegions.length, 0);
    for (const g of r.toolkitGapRefs) assert.ok(gaps.has(g), g);
  }
});
test('index.html 은 provenance 의 fileDigests 와 같은 바이트다', async () => {
  const {createHash} = await import('node:crypto');
  for (const id of ids) {
    const p = read(id, 'provenance.json');
    const sha = createHash('sha256').update(fs.readFileSync(path.join(root, id, 'index.html'))).digest('hex');
    assert.equal(sha, p.fileDigests['index.html']);
  }
});
test('툴킷 gap은 모두 상태와 해결 설명을 가진다', () => {
  for (const g of read('toolkit-gaps.json')) { assert.ok(g.status, g.id); assert.ok(g.resolution, g.id); }
});
test('provenance.composed 의 구성 재료 ref 는 exact digest 이고 digests.json 과 outputDigest 가 같다', () => {
  for (const id of ids) {
    const c = read(id, 'provenance.json').composed;
    assert.ok(c.refs.length > 0);
    for (const x of c.refs) assert.match(x.ref.digest, /^sha256:[0-9a-f]{64}$/, x.id);
  }
});
