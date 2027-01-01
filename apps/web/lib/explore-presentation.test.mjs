import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {catalogSnapshot} from '@winterholic/design-system-static-kit/service';
import {curatedDesignRefs, extendedDesignRefs} from './api/preview-recipes.mjs';
import {CLASSIFIED, FORMS, FORM_IDS, formOfExhibit, formOfTemplate, gridSpan} from '../features/explore/presentation.mjs';

const root = path.resolve(import.meta.dirname, '../../../exhibits/flagship-candidates');
const read = (...p) => JSON.parse(fs.readFileSync(path.join(root, ...p), 'utf8'));
const ids = fs.readdirSync(root).filter(n => fs.existsSync(path.join(root, n, 'record.json')));
const templates = catalogSnapshot().templates;

test('형태 4종은 주 폭과 열 수를 가지고 고밀도만 더 넓다', () => {
  assert.deepEqual([...FORM_IDS].sort(), ['landscape', 'landscape-dense', 'mobile', 'portrait']);
  assert.ok(gridSpan('landscape-dense') > gridSpan('landscape'));
  assert.equal(FORMS.mobile.primary, 'mobile');
  for (const f of Object.values(FORMS)) assert.ok(f.why.length > 10, f.id);
  assert.equal(gridSpan('없는 형태'), FORMS.landscape.span);
});

test('모든 대표 디자인 템플릿이 형태를 갖고, 분류가 카탈로그에 없는 템플릿 id를 가리키지 않는다', () => {
  const byTemplate = new Map(templates.map(t => [t.id, t.pageType]));
  for (const [kind, list] of Object.entries(CLASSIFIED)) for (const id of list) assert.ok(byTemplate.has(id), `${kind}: 카탈로그에 없는 템플릿 ${id}`);
  const used = new Set([...curatedDesignRefs(), ...extendedDesignRefs()].map(r => r.ref.template));
  const count = {};
  for (const id of used) { const form = formOfTemplate(id, byTemplate.get(id)); assert.ok(FORM_IDS.includes(form), id); count[form] = (count[form] ?? 0) + 1; }
  // 네 형태가 모두 실제 작품에 쓰인다(표에만 있고 쓰이지 않는 형태가 없다).
  for (const f of FORM_IDS) assert.ok(count[f] > 0, `${f} 에 해당하는 템플릿이 없다`);
  // 가로형이 다수이고 나머지는 분명한 이유가 있는 것만이다.
  assert.ok(count.landscape > count['landscape-dense'], JSON.stringify(count));
  for (const id of ['dashboard-overview', 'sales-dashboard', 'audit-log']) assert.equal(formOfTemplate(id, byTemplate.get(id)), 'landscape-dense');
  for (const id of ['team-chat', 'music-player']) assert.equal(formOfTemplate(id, byTemplate.get(id)), 'mobile');
  assert.equal(formOfTemplate('blog-post', 'article'), 'portrait');
  assert.equal(formOfTemplate('saas-landing', 'landing'), 'landscape');
});

test('후보 전시는 형태를 기록에 선언하고 1:1 확대 위치가 실제 캡처 안에 있다', () => {
  const report = read('browser-report.json');
  for (const id of ids) {
    const r = read(id, 'record.json');
    const {form, declared} = formOfExhibit(r);
    assert.ok(declared, `${id}: presentation.form 없음`);
    assert.ok(FORM_IDS.includes(form));
    const p = r.presentation;
    assert.equal(p.primaryWidth, 1440); assert.equal(p.mobileWidth, 390);
    assert.ok(p.zoom.length >= 3, id);
    for (const z of p.zoom) {
      assert.ok(z.label && z.note, `${id}/${z.id}`);
      assert.ok(z.x >= 0 && z.x < p.primaryWidth && z.y >= 0 && z.y < report[id]['1440'].height, `${id}/${z.id} 가 캡처 밖`);
    }
    assert.equal(new Set(p.zoom.map(z => z.id)).size, p.zoom.length);
  }
  assert.equal(formOfExhibit({}).form, 'landscape');
  assert.equal(formOfExhibit({presentation: {form: 'x'}}).declared, false);
});

// webp 헤더에서 크기를 읽는다(sharp 없이 검사하려는 것).
function webpSize(buf) {
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF'); assert.equal(buf.toString('ascii', 8, 12), 'WEBP');
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8 ') return {w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff};
  if (kind === 'VP8X') return {w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3)};
  if (kind === 'VP8L') { const b = buf.readUInt32LE(21); return {w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1}; }
  throw new Error('알 수 없는 webp: ' + kind);
}
test('목록·상세용 webp 는 캡처와 같은 크기이고 jpg 보다 작다(원본 캡처를 다시 인코딩한 것)', () => {
  const report = read('browser-report.json');
  for (const id of ids) {
    const want = {'desktop-view': [1440, 900], 'desktop-view-720': [720, 450], 'desktop-full': [1440, report[id]['1440'].height], 'mobile-view': [390, 844], 'mobile-full': [390, report[id]['390'].height]};
    for (const [name, [w, h]] of Object.entries(want)) {
      const buf = fs.readFileSync(path.join(root, id, `preview-${name}.webp`));
      assert.deepEqual(webpSize(buf), {w, h}, `${id}/${name}`);
      const jpg = path.join(root, id, `preview-${name.replace('-720', '')}.jpg`);
      assert.ok(buf.length < fs.statSync(jpg).size, `${id}/${name}: webp 가 jpg 보다 작지 않다`);
    }
  }
});

// 모바일 중심 fixture 견본: 목록이 정적 webp 를 쓰므로, 원본 렌더가 바뀌면 견본이 낡은 것을 여기서 잡는다.
test('모바일 중심 fixture 견본은 모두 있고 390x844이며 지금의 렌더 문서에서 찍은 것이다', async () => {
  const {buildDesignDocument} = await import('./api/preview-recipes.mjs');
  const {parseDesignId, resetArgs} = await import('../features/explore/id.ts');
  const {compileBlueprint} = await import('@winterholic/design-system-static-kit/service');
  const {mobileDesignIds, inputDigest, VIEWPORT} = await import('../../../scripts/fixture-mobile/lib.mjs');
  const dir = path.resolve(import.meta.dirname, '../../../exhibits/fixture-mobile');
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'));
  const ids = mobileDesignIds();
  assert.ok(ids.length >= 10, String(ids.length));
  assert.deepEqual(Object.keys(manifest.items), ids, 'manifest 와 모바일 중심 목록이 다르다(produce.mjs 를 다시 돌린다)');
  assert.deepEqual(manifest.viewport, VIEWPORT);
  for (const id of ids) {
    const buf = fs.readFileSync(path.join(dir, `${id}.webp`));
    assert.deepEqual(webpSize(buf), {w: 390, h: 844}, id);
    const built = buildDesignDocument(parseDesignId(id), resetArgs);
    assert.equal(built.ok, true, id);
    // team-chat 은 목록 카드가 반응형 개정판을 쓰므로 견본도 같은 문서다(responsive-chat.server.ts 와 같은 재료).
    const doc = id === 'team-chat' ? {...built.doc, catalogVersion: '2.7.0', materials: {palette: 'palette:static-kit', subtokenSet: 'subtoken-set:standard', typeSystem: 'type-system:mobile-app', renderRevision: 'responsive-1'}} : built.doc;
    const out = compileBlueprint(doc, {include: ['html', 'css']});
    assert.equal(out.ok, true, id);
    assert.equal(inputDigest(out.value.html), manifest.items[id].inputDigest, `${id}: 렌더 문서가 바뀌었다. 견본을 다시 찍는다(scripts/fixture-mobile/produce.mjs)`);
  }
});
