import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {compileBlueprint} from '@winterholic/design-system-static-kit/service';
import {buildDesignDocument, catalogRows, curatedDesignRefs, extendedDesignRefs, EXTENDED_THEME_TEMPLATES} from './api/preview-recipes.mjs';
import {formatDesignId, resetArgs} from '../features/explore/id.ts';
import {EMPTY_QUERY, featuredOrder, filterRows, readQuery, writeQuery} from '../features/explore/list-query.ts';

const templates = Object.fromEntries(catalogRows('templates', ['id', 'label', 'pageType']).map(t => [t.id, t]));
const themes = Object.fromEntries(catalogRows('themes', ['id', 'name', 'category']).map(t => [t.id, t]));
const palettes = Object.fromEntries(catalogRows('palettes', ['id', 'name']).map(p => [p.id, p]));

function toRow({ref, concept, conceptId, extended}) {
  const built = buildDesignDocument(ref, resetArgs);
  assert.equal(built.ok, true, formatDesignId(ref));
  const doc = built.doc;
  return {
    id: formatDesignId(ref), template: ref.template, label: templates[ref.template].label, pageType: templates[ref.template].pageType, pageTypeLabel: templates[ref.template].pageType,
    themeId: doc.theme, themeName: themes[doc.theme].name, styleId: themes[doc.theme].category, styleLabel: themes[doc.theme].category, variantLabel: null,
    paletteId: doc.palette, paletteName: palettes[doc.palette]?.name ?? doc.palette, resolvedMode: doc.mode, concept, conceptId, extended: extended === true, curationLabel: null,
  };
}

const curated = curatedDesignRefs();
const extended = extendedDesignRefs();
const rows = [...curated, ...extended].map(toRow);

test('extended refs expose exactly the themes the pinned 256 never show, and all compile', () => {
  const shown = new Set(curated.map(toRow).map(r => r.themeId));
  const unseen = Object.keys(themes).filter(id => !shown.has(id)).sort();
  assert.deepEqual(unseen, Object.keys(EXTENDED_THEME_TEMPLATES).sort());
  assert.equal(extended.length, 8);
  assert.deepEqual([...new Set(extended.map(e => e.ref.theme))].sort(), unseen);
  const curatedIds = new Set(curated.map(c => formatDesignId(c.ref)));
  for (const e of extended) {
    const id = formatDesignId(e.ref);
    assert.ok(!curatedIds.has(id), `${id} must not collide with the pinned set`);
    const built = buildDesignDocument(e.ref, resetArgs);
    assert.equal(compileBlueprint(built.doc, {include: ['html']}).ok, true, id);
  }
});

test('featured order is a permutation: membership is unchanged', () => {
  const ordered = featuredOrder(rows);
  assert.equal(ordered.length, rows.length);
  assert.deepEqual(ordered.map(r => r.id).sort(), rows.map(r => r.id).sort());
});

test('first screen: >= 8 page types, no repeated structure, no neighbouring page type, new themes visible', () => {
  const first = featuredOrder(rows).slice(0, 24);
  assert.ok(new Set(first.map(r => r.pageType)).size >= 8);
  assert.equal(new Set(first.map(r => r.template)).size, 24, 'identical structure repeats');
  for (let i = 1; i < first.length; i++) assert.notEqual(first[i].pageType, first[i - 1].pageType, `neighbours ${i - 1}/${i}`);
  const themesShown = new Set(first.filter(r => r.extended).map(r => r.themeId));
  assert.deepEqual([...themesShown].sort(), Object.keys(EXTENDED_THEME_TEMPLATES).sort());
  assert.ok(new Set(first.map(r => r.themeId)).size >= 20, 'themes should be varied too');
});

test('mode, palette and concept filters match the data and survive a URL round trip', () => {
  const allowed = {
    types: [...new Set(rows.map(r => r.pageType))], styles: [...new Set(rows.map(r => r.styleId))], themes: [...new Set(rows.map(r => r.themeId))],
    modes: [...new Set(rows.map(r => r.resolvedMode))], palettes: [...new Set(rows.map(r => r.paletteId))], concepts: [...new Set(rows.map(r => r.conceptId).filter(Boolean))],
  };
  const dark = filterRows(rows, {...EMPTY_QUERY, mode: 'dark'});
  assert.equal(dark.length, rows.filter(r => r.resolvedMode === 'dark').length);
  assert.ok(dark.length > 0 && dark.every(r => r.resolvedMode === 'dark'));
  const palette = allowed.palettes[0];
  assert.ok(filterRows(rows, {...EMPTY_QUERY, palette}).every(r => r.paletteId === palette));
  const concept = allowed.concepts[0];
  const byConcept = filterRows(rows, {...EMPTY_QUERY, concept});
  assert.ok(byConcept.length > 0 && byConcept.every(r => r.conceptId === concept));
  const query = {...EMPTY_QUERY, mode: 'dark', palette, concept};
  const parsed = new URLSearchParams(writeQuery(query));
  assert.deepEqual(readQuery({get: name => parsed.get(name)}, allowed), query);
  assert.equal(readQuery({get: name => (name === 'mode' ? 'neon' : null)}, allowed).mode, '');
});

test('legacy combos route no longer shows internal QA wording to the public', () => {
  const src = readFileSync(resolve(import.meta.dirname, '../app/explore/combos/page.tsx'), 'utf8');
  assert.doesNotMatch(src, /내부 QA 작업 공간|연결 미설정/);
  assert.match(src, /redirect\(target\?\?'\/explore\/materials'\)/);
});
