// Explore 목록의 URL 쿼리 ↔ 필터 상태, 필터·검색·정렬·쪽 나누기. 서버(렌더)와 클라이언트(입력 UI)가 같은 규칙을 쓰도록 순수 함수로 둔다.

export const PAGE_SIZE = 24;
export const SORTS = [
  {id: 'recommended', label: '추천순'},
  {id: 'name', label: '이름순'},
  {id: 'theme', label: '테마순'},
] as const;
export type SortId = (typeof SORTS)[number]['id'];

export type ExploreQuery = {q: string; type: string; style: string; theme: string; mode: string; palette: string; concept: string; sort: SortId; page: number};
export const EMPTY_QUERY: ExploreQuery = {q: '', type: '', style: '', theme: '', mode: '', palette: '', concept: '', sort: 'recommended', page: 1};

type Params = {get(name: string): string | null};

/** 알 수 없는 값은 버린다(기본값으로 읽는다). 서버와 클라이언트가 같은 값을 읽도록 허용 목록을 받는다. */
export type Allowed = {types: string[]; styles: string[]; themes: string[]; modes: string[]; palettes: string[]; concepts: string[]};

export function readQuery(params: Params, allowed: Allowed): ExploreQuery {
  const pick = (name: string, ok: string[]) => { const v = params.get(name) ?? ''; return ok.includes(v) ? v : ''; };
  const sort = params.get('sort') as SortId | null;
  const page = Number(params.get('page'));
  return {
    q: (params.get('q') ?? '').trim().slice(0, 80),
    type: pick('type', allowed.types),
    style: pick('style', allowed.styles),
    theme: pick('theme', allowed.themes),
    mode: pick('mode', allowed.modes),
    palette: pick('palette', allowed.palettes),
    concept: pick('concept', allowed.concepts),
    sort: SORTS.some(s => s.id === sort) ? sort! : 'recommended',
    page: Number.isInteger(page) && page > 1 ? page : 1,
  };
}

/** 기본값과 같은 항목은 쓰지 않는다. 그래서 '초기화'는 빈 쿼리다. */
export function writeQuery(query: ExploreQuery): string {
  const p = new URLSearchParams();
  if (query.q) p.set('q', query.q);
  if (query.type) p.set('type', query.type);
  if (query.style) p.set('style', query.style);
  if (query.theme) p.set('theme', query.theme);
  if (query.mode) p.set('mode', query.mode);
  if (query.palette) p.set('palette', query.palette);
  if (query.concept) p.set('concept', query.concept);
  if (query.sort !== EMPTY_QUERY.sort) p.set('sort', query.sort);
  if (query.page > 1) p.set('page', String(query.page));
  return p.toString();
}

export type Row = {id: string; template: string; label: string; pageType: string; pageTypeLabel: string; themeId: string; themeName: string; styleId: string; styleLabel: string; variantLabel: string | null; paletteId: string; paletteName: string; resolvedMode: string; concept: string | null; conceptId: string | null; extended?: boolean; curationLabel: string | null};

const haystack = (d: Row) => [d.id, d.label, d.pageTypeLabel, d.themeId, d.themeName, d.styleLabel, d.variantLabel, d.paletteName, d.concept, d.curationLabel].filter(Boolean).join(' ').toLowerCase();

export function filterRows<T extends Row>(rows: T[], query: ExploreQuery): T[] {
  const words = query.q.toLowerCase().split(/\s+/).filter(Boolean);
  const out = rows.filter(d => (
    (!query.type || d.pageType === query.type)
    && (!query.style || d.styleId === query.style)
    && (!query.theme || d.themeId === query.theme)
    && (!query.mode || d.resolvedMode === query.mode)
    && (!query.palette || d.paletteId === query.palette)
    && (!query.concept || d.conceptId === query.concept)
    && words.every(w => haystack(d).includes(w))
  ));
  // 추천순은 다양성 정렬이다(featuredOrder). 카탈로그 순서는 같은 템플릿이 연달아 나와 첫 화면이 단조롭다.
  if (query.sort === 'name') return [...out].sort((a, b) => a.label.localeCompare(b.label, 'ko') || a.id.localeCompare(b.id));
  if (query.sort === 'theme') return [...out].sort((a, b) => a.themeName.localeCompare(b.themeName, 'ko') || a.label.localeCompare(b.label, 'ko'));
  return featuredOrder(out);
}

export function paginate<T>(rows: T[], page: number, size = PAGE_SIZE) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pages);
  return {items: rows.slice((current - 1) * size, current * size), page: current, pages, total: rows.length};
}

/**
 * 추천순: 페이지 유형, 구조(템플릿), 테마, 스타일, 팔레트, 모드가 겹치지 않게 번갈아 고르는 탐욕 정렬.
 * 매 단계에서 지금까지 많이 나온 값을 가진 항목일수록 벌점이 커서 뒤로 밀린다. 같은 점수면 원래 순서가 앞선 쪽이다.
 * - 같은 템플릿은 모든 템플릿이 한 번씩 나올 때까지 다시 나오지 않는다(벌점이 압도적이다).
 * - 6번째 칸마다 아직 나오지 않은 추가 테마 사례(extended)를 우선한다. 한 번도 안 보이던 테마가 첫 화면에 섞이게 하려는 것이다.
 * 집합은 바꾸지 않는다. 순서만 바꾼다.
 */
export const FEATURED_NEW_THEME_EVERY = 6;
export function featuredOrder<T extends Row>(rows: T[]): T[] {
  const seen = {template: new Map<string, number>(), pageType: new Map<string, number>(), theme: new Map<string, number>(), style: new Map<string, number>(), palette: new Map<string, number>(), mode: new Map<string, number>(), concept: new Map<string, number>()};
  const n = (m: Map<string, number>, key: string) => m.get(key) ?? 0;
  const bump = (m: Map<string, number>, key: string) => m.set(key, n(m, key) + 1);
  const left = rows.map((_, i) => i);
  const out: T[] = [];
  while (left.length) {
    const wantsNewTheme = (out.length + 1) % FEATURED_NEW_THEME_EVERY === 0;
    let bestAt = 0, best = Infinity;
    for (let at = 0; at < left.length; at++) {
      const d = rows[left[at]];
      let score = 1000 * n(seen.template, d.template) + 12 * n(seen.pageType, d.pageType) + 6 * n(seen.theme, d.themeId)
        + 3 * n(seen.style, d.styleId) + 2 * n(seen.palette, d.paletteId) + 2 * n(seen.mode, d.resolvedMode) + (d.conceptId ? n(seen.concept, d.conceptId) : 0);
      if (wantsNewTheme && d.extended && n(seen.theme, d.themeId) === 0) score -= 100;
      if (score < best) { best = score; bestAt = at; }
    }
    const pick = rows[left.splice(bestAt, 1)[0]];
    out.push(pick);
    bump(seen.template, pick.template); bump(seen.pageType, pick.pageType); bump(seen.theme, pick.themeId); bump(seen.style, pick.styleId);
    bump(seen.palette, pick.paletteId); bump(seen.mode, pick.resolvedMode); if (pick.conceptId) bump(seen.concept, pick.conceptId);
  }
  return out;
}
