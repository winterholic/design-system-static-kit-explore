// 후보 2개(최종)와 비교에 쓴 대안의 입력 정의. 입력은 Core ./compose 의 runVertical 인자 그대로다(재료·조립을 툴킷 밖에서 손대지 않는다).
import {meridianContent} from './data/meridian.mjs';
import {northlineContent} from './data/northline.mjs';

const T02_QUERY = '차분하고 정밀한 금융 업무 터미널 다크';
const T04_QUERY = '건축 스튜디오 에디토리얼 포트폴리오 라이트 절제된 세리프';
const t02 = (over = {}, content = {kpis: true}, structure = {pattern: 'erp-workspace'}) => ({query: T02_QUERY, purpose: 'work-dashboard', composition: 'workbench', selection: 'harmonious', alt: 0, content: meridianContent(content), structure, ...over});
const t04 = (over = {}, structure = {}) => ({query: T04_QUERY, purpose: 'creative-portfolio', composition: 'seeded', selection: 'harmonious', alt: 0, content: northlineContent(), structure: {pattern: 'portfolio-showcase', shell: 'masthead', featured: 'first', renderRevision: 'responsive-10', ...structure}, ...over});

const NORTHLINE_PICKS = ['style-context:studio', 'palette:graphite-mono', 'type-system:doc-exp-mixed-serif', 'surface:hairline-panel', 'background:plain-canvas', 'motion:still', 'media:fine-editorial'];
export const FINALS = [
  // r4: 위험 시각화(통화별 노출·손익률 분포·손실 상위)를 넣은 dashboard-grid + responsive-10(content.actions가 템플릿 기본 행동을 대체). 비교 기록은 docs/flagship-candidates-r4-2026-12-30.md
  {id: 'meridian-risk-terminal', task: 'T02', title: 'Meridian 포지션 위험 터미널', args: t02({alt: 1}, {kpis: true, risk: true}, {pattern: 'dashboard-grid', renderRevision: 'responsive-10'})},
  // Core 2.2.4 에서는 조화 1순위가 cool-gray-studio(복숭아색 배경)로 바뀌어 r4 결정("복숭아색이라 건축 톤과 어긋남")과 달라졌다. r4 가 고른 재료 ref 를 그대로 고정해 같은 시각 방향을 다시 만든다.
  {id: 'northline-architecture', task: 'T04', title: 'Northline 건축 스튜디오', args: (() => { const a = t04({alt: 0}); delete a.alt; return {...a, selection: 'independent', pick: NORTHLINE_PICKS}; })()},
];

// 비교한 대안(최종 선택 전 실제로 조립·렌더한 것). id는 결정 기록의 이름이다.
export const ALTERNATIVES = [
  {of: 'T02', id: 't02-alt0-insight', note: '조화 1순위 방향(insight/ocean-cool), 행 상세 없음', args: t02({alt: 0})},
  {of: 'T02', id: 't02-alt1-ledger-nodetail', note: 'r3 최종과 같은 방향에서 접기 없이 행 상세도 없는 변형(390 문서 2622px, 좁은 폭에서 숨긴 열 값에 닿을 길이 없음)', args: (() => { const a = t02({alt: 1}); delete a.content.table.hiddenColumns; return a; })()},
  {of: 'T02', id: 't02-r2-rowdetails', note: 'r2 최종(행 상세 30개, 접기 없음, h4 구역으로 axe heading-order 1건; 390 12867px)', args: t02({alt: 1}, {kpis: true, rowDetails: true, fold: false})},
  {of: 'T02', id: 't02-alt2-wine', note: '조화 대안 2(wine/clay-earth)', args: t02({alt: 2})},
  {of: 'T02', id: 't02-alt3-cafe', note: '조화 대안 3(cafe/cedar-woodland)', args: t02({alt: 3})},
  {of: 'T02', id: 't02-light-list', note: '라이트 질의, KPI 대신 위험 목록(list) 구성', args: t02({query: '차분하고 정밀한 금융 업무 터미널 라이트'}, {kpis: false, list: true})},
  {of: 'T04', id: 't04-alt1-magazine', note: '조화 대안 1(magazine/cool-gray-studio)', args: t04({alt: 1})},
  {of: 'T04', id: 't04-alt2-gallery', note: '조화 대안 2(gallery/alabaster-pure)', args: t04({alt: 2})},
  {of: 'T04', id: 't04-topbar-nofeatured', note: '구조 변형: topbar 셸(정적 데모 띠 없음, masthead 성격 상실). r2 옵션 적용', args: t04({alt: 0}, {shell: 'topbar', featured: 'none'})},
  // r2 대안(Core W30 옵션 비교)
  {of: 'T02', id: 't02-r2-r10', note: 'r3 최종 + structure.renderRevision responsive-10(접기 유지: 768 짧아지나 390은 카드 행이라 최종보다 길고 상단 내비가 아이콘만 남음)', args: (() => { const a = t02({alt: 1}); a.structure.renderRevision = 'responsive-10'; return a; })()},
  // r4 대안(위험 시각화 구성 비교)
  {of: 'T02', id: 't02-r3-erp-fold', note: 'r3 최종: erp-workspace + KPI + 표(접기), 위험 시각화 없음, 템플릿 기본 행동(주문 추가·내보내기) 노출. 1440 1741 / 768 3054 / 390 3726px', args: t02({alt: 1})},
  {of: 'T02', id: 't02-r4-dg-nofold', note: 'dashboard-grid + 위험 시각화 + 접기 없음(390에서 숨긴 열 6개(이름·현재가·수량·평가금액·시각·통화)가 display:none이고 닿을 길이 없음을 확인). 390 6090px', args: t02({alt: 1}, {kpis: true, risk: true, fold: false}, {pattern: 'dashboard-grid', renderRevision: 'responsive-10'})},
  {of: 'T02', id: 't02-r4-dg-autoaxis', note: '최종과 같고 막대 축을 자동(axis 입력 없음)에 맡긴 것: 막대 최대 25.1에 축이 50까지라 막대가 절반만 쓴다', args: t02({alt: 1}, {kpis: true, risk: true, axisFit: false}, {pattern: 'dashboard-grid', renderRevision: 'responsive-10'})},
];
