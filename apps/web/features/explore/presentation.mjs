// 작품의 "형태"와 그에 따른 전시 규칙. 카탈로그에는 주 폭·형태 데이터가 없어서(MPP-03 실측) 전시가 정한다.
// 여기 값은 작품의 품질 판정이 아니라 어떤 크기와 어떤 폭으로 먼저 보여 줄지에 대한 규칙이다.
// 목록 카드 비율·그리드 span·상세의 첫 폭이 모두 이 표 하나에서 나온다(새 레지스트리를 만들지 않는다: 형태 id 4개와 템플릿 목록뿐).

/**
 * span: 6열 그리드에서 차지하는 열 수(960px 이상). 고밀도 화면은 글자가 읽히려면 더 큰 표시 폭이 필요하고, 모바일 중심은 두 장(390 + 1280)을 나란히 둬야 해서 같은 폭을 쓴다.
 * primary: 상세에서 먼저 보여 줄 폭.
 */
export const FORMS = Object.freeze({
  'landscape-dense': {id: 'landscape-dense', label: '가로 고밀도', primary: 'desktop', span: 3, why: '표·차트·목록이 촘촘한 업무 화면입니다. 글자를 읽으려면 넓은 폭이 필요합니다.'},
  landscape: {id: 'landscape', label: '가로형', primary: 'desktop', span: 2, why: '넓은 화면의 구도와 여백이 정체성인 화면입니다.'},
  portrait: {id: 'portrait', label: '세로형', primary: 'desktop', span: 2, why: '좁은 한 열로 읽거나 채우는 긴 화면입니다. 첫 화면 뒤의 흐름은 전체 보기에서 확인합니다.'},
  mobile: {id: 'mobile', label: '모바일 중심', primary: 'mobile', span: 3, why: '손에 쥔 화면이 주 사용처인 서비스입니다. 390px 화면부터 엽니다.'},
});
export const FORM_IDS = Object.freeze(Object.keys(FORMS));
export const DEVICE_WIDTH = Object.freeze({desktop: 1280, mobile: 390});

// 기술 fixture(카탈로그 템플릿) 분류. 템플릿 id 로 정하고, 나머지는 pageType 으로 정하며 그 밖은 landscape 다.
export const CLASSIFIED = Object.freeze({
  dense: ['dashboard-overview', 'finance-overview', 'hr-people', 'project-board', 'sales-dashboard', 'audit-log', 'dashboard-analytics', 'status-page', 'api-reference', 'docs-reference', 'changelog', 'admin-table', 'job-board', 'property-search', 'event-schedule', 'team-directory', 'inbox', 'support-queue', 'calendar-view'],
  mobile: ['team-chat', 'music-player', 'order-tracking', 'onboarding-wizard', 'offline'],
  portrait: ['tutorial', 'incident-report', 'campaign-poster', 'wedding-invite', 'policy'],
});
const DENSE = new Set(CLASSIFIED.dense), MOBILE = new Set(CLASSIFIED.mobile), PORTRAIT_TEMPLATES = new Set(CLASSIFIED.portrait);
const PORTRAIT_PAGE_TYPES = new Set(['article', 'auth', 'form', 'error']);

export function formOfTemplate(template, pageType) {
  if (MOBILE.has(template)) return 'mobile';
  if (DENSE.has(template)) return 'landscape-dense';
  if (PORTRAIT_TEMPLATES.has(template) || PORTRAIT_PAGE_TYPES.has(pageType)) return 'portrait';
  return 'landscape';
}

/** 후보 전시의 형태는 record.presentation.form 이 정본이다. 없거나 모르는 값이면 가로형으로 읽고 이유를 돌려준다. */
export function formOfExhibit(record) {
  const form = record?.presentation?.form;
  return FORM_IDS.includes(form) ? {form, declared: true} : {form: 'landscape', declared: false};
}

/** 6열 그리드에서 차지하는 열 수. CSS 는 이 값을 --span 으로 받아 쓴다(값을 CSS 에 따로 적지 않는다). */
export function gridSpan(form) { return (FORMS[form] ?? FORMS.landscape).span; }
/** 2열 그리드(600~959px)에서의 열 수. 넓은 형태만 한 줄을 모두 쓴다. */
export const gridSpanNarrow = form => gridSpan(form) > 2 ? 2 : 1;

/**
 * 한 쪽(24개) 안의 카드를 6열 줄이 빈칸 없이 차도록 다시 늘어놓는다. 형태마다 폭(3열/2열)과 키가 달라서 추천 순서 그대로 두면
 * 3열+2열 뒤에 1열이 비거나, 키가 다른 카드가 한 줄에 섞여 짧은 카드 밑이 휑해진다.
 * 규칙: 줄의 첫 카드는 남은 것 중 가장 앞의 것. 나머지는 같은 줄 종류(넓은 것 / 가로형 / 세로형)의 뒤쪽 카드에서 먼저 채우고,
 * 없으면 폭이 맞는 다른 종류로 채운다. 짝이 없는 넓은 카드는 맨 뒤로 보낸다. 쪽 사이 순서는 건드리지 않는다.
 * DOM 순서가 곧 화면 순서라 읽는 순서와 보이는 순서가 같다.
 */
export const rowClassOf = form => gridSpan(form) >= 3 ? 'wide' : form === 'portrait' ? 'tall' : 'land';
export function packRows(items, formOf, columns = 6) {
  const span = it => gridSpan(formOf(it));
  const cls = it => rowClassOf(formOf(it));
  const rest = [...items], out = [], deferred = [];
  while (rest.length) {
    const head = rest.shift();
    let room = columns - span(head);
    const row = [head];
    while (room > 0) {
      let at = rest.findIndex(it => cls(it) === cls(head) && span(it) <= room);
      // 넓은 카드는 넓은 카드끼리만 짝을 짓는다(한 줄 = 3+3). 짝이 없으면 뒤로 미룬다.
      if (at < 0 && cls(head) !== 'wide') at = rest.findIndex(it => cls(it) !== 'wide' && span(it) <= room);
      if (at < 0) break;
      row.push(...rest.splice(at, 1)); room -= span(row.at(-1));
    }
    if (room > 0 && cls(head) === 'wide' && row.length === 1) { deferred.push(head); continue; }
    out.push(...row);
  }
  return [...out, ...deferred];
}
