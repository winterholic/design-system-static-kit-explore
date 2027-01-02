// T02 Meridian 포지션 위험 터미널의 콘텐츠. 모든 수치는 아래 원자료(가상 종목, 가정 환율)에서 계산한다: 손으로 쓴 합계가 없다.
// 가상 발행사만 쓴다(실존 종목의 시세를 지어내지 않기 위해). 환율은 이 화면 전용 가정값이다.
export const AS_OF = '2026-12-29';
export const FX_KRW = Object.freeze({KRW: 1, USD: 1380, JPY: 9.2, EUR: 1490, GBP: 1740, HKD: 177});
const CCY_SYMBOL = {KRW: '₩', USD: '$', JPY: '¥', EUR: '€', GBP: '£', HKD: 'HK$'};
const DECIMALS = {KRW: 0, JPY: 0, USD: 2, EUR: 2, GBP: 2, HKD: 2};
// [종목코드, 이름, 통화, 현재가, 평균단가, 수량, 마지막 갱신, 관심목록]
const POSITIONS = [
  ['HBT', '한빛테크', 'KRW', 84200, 79600, 310, '09:41', 1],
  ['DHE', '동해에너지', 'KRW', 31850, 36400, 1200, '09:41', 1],
  ['SRM', '새롬반도체', 'KRW', 152300, 131000, 140, '09:41', 1],
  ['BGL', '북극물류', 'KRW', 12480, 12950, 2600, '09:40', 0],
  ['MRH', '미래헬스', 'KRW', 47100, 41800, 420, '09:41', 0],
  ['NLR', 'Norland Robotics', 'USD', 184.35, 162.1, 95, '23:12', 1],
  ['QTX', 'Quartzline Systems', 'USD', 71.8, 78.25, 210, '23:12', 0],
  ['HVN', 'Harven Biologics', 'USD', 36.42, 41.9, 380, '23:11', 1],
  ['ALC', 'Alcove Cloud', 'USD', 312.6, 255.4, 44, '23:12', 0],
  ['PWR', 'Pierwater Utilities', 'USD', 58.15, 57.3, 260, '23:12', 0],
  ['SKY', 'Skyfold Aerospace', 'USD', 128.9, 139.7, 85, '23:10', 0],
  ['KMS', 'Kamosu Precision', 'JPY', 5420, 4980, 700, '15:00', 1],
  ['TOU', '東雲化学', 'JPY', 2874, 3105, 1100, '15:00', 0],
  ['NSK', 'Nishikaze Foods', 'JPY', 1936, 1802, 1600, '15:00', 0],
  ['YMT', 'Yamatsuki Rail', 'JPY', 8830, 8410, 240, '15:00', 0],
  ['ARD', 'Ardelle Luxe', 'EUR', 612.4, 548.9, 22, '17:35', 1],
  ['VND', 'Vandermeer Optics', 'EUR', 285.15, 301.6, 48, '17:35', 0],
  ['BRK', 'Brekke Marine', 'EUR', 43.78, 41.2, 330, '17:35', 0],
  ['SOL', 'Solaire Grid', 'EUR', 19.64, 22.8, 900, '17:35', 0],
  ['WLD', 'Wildmoor Brewing', 'GBP', 31.2, 28.65, 420, '16:30', 0],
  ['CRN', 'Cranmoor Insurance', 'GBP', 14.92, 14.1, 1300, '16:30', 0],
  ['TRQ', 'Torquay Mining', 'GBP', 8.46, 9.74, 2100, '16:30', 1],
  ['HLX', 'Helixon Pharma', 'GBP', 105.8, 118.3, 70, '16:30', 0],
  ['LNG', '龍港貿易', 'HKD', 58.7, 52.3, 900, '16:08', 0],
  ['JDE', 'Jadeport Holdings', 'HKD', 23.15, 24.8, 2400, '16:08', 0],
  ['SWT', 'Seawatch Logistics', 'HKD', 142.4, 133.9, 310, '16:08', 1],
  ['CPL', 'Capella Mobility', 'USD', 22.9, 19.35, 650, '23:12', 0],
  ['ORB', 'Orbitel Networks', 'USD', 94.55, 104.2, 180, '23:09', 0],
  ['GRV', '그로브푸드', 'KRW', 18640, 17100, 1800, '09:40', 0],
  ['STN', 'Stonebridge Capital', 'GBP', 64.35, 60.2, 190, '16:30', 0],
];
const minus = '\u2212';
const pct = (v, digits = 2) => (v < 0 ? minus : '+') + Math.abs(v).toFixed(digits) + '%';
const num = (v, d) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
const money = (ccy, v) => CCY_SYMBOL[ccy] + num(v, DECIMALS[ccy]);
export const krw = v => '₩' + num(Math.round(v), 0);
const eok = v => (v / 1e8).toFixed(1) + '억';

export function positions() {
  return POSITIONS.map(([symbol, name, ccy, price, avg, qty, time, watch]) => {
    const fx = FX_KRW[ccy], value = price * qty * fx, cost = avg * qty * fx;
    return {symbol, name, ccy, price, avg, qty, time, watch: !!watch, value, cost, plPct: (price / avg - 1) * 100, plKrw: value - cost};
  });
}
export function summary() {
  const ps = positions(), value = ps.reduce((a, p) => a + p.value, 0), cost = ps.reduce((a, p) => a + p.cost, 0);
  const byCcy = {};
  for (const p of ps) byCcy[p.ccy] = (byCcy[p.ccy] ?? 0) + p.value;
  const ccyRows = Object.entries(byCcy).sort((a, b) => b[1] - a[1]);
  const losers = ps.filter(p => p.plPct < 0);
  const worst = [...ps].sort((a, b) => a.plPct - b.plPct)[0];
  const deep = ps.filter(p => p.plPct <= -8);
  return {ps, value, cost, plKrw: value - cost, plPct: (value / cost - 1) * 100, ccyRows, losers, worst, deep};
}

const row = (p, total) => ({
  symbol: (p.watch ? '★ ' : '') + p.symbol, name: p.name, price: money(p.ccy, p.price), qty: num(p.qty, 0),
  value: krw(p.value), pl: pct(p.plPct), updated: `${AS_OF} ${p.time}`, ccy: p.ccy,
});

/** opts.kpis: KPI 줄을 넣는가 / opts.rowDetails: 행 상세 / opts.list: 오른쪽 위험 목록 */
export function meridianContent({kpis = true, rowDetails = false, list = false, fold = true, risk = false, axisFit = true} = {}) {
  const s = summary(), top = s.ccyRows[0], total = s.value;
  const sorted = [...s.ps].sort((a, b) => a.plPct - b.plPct);
  const content = {
    name: 'Meridian',
    dateline: false, // 사이드바 셸이라 띠가 없지만 제작 메타 문구가 새지 않도록 명시한다(ADR v2-0014).
    title: '포지션 위험 터미널',
    description: `보유 ${s.ps.length}종목, 평가금액 ${eok(s.value)}원(가정 환율). 손실 종목 ${s.losers.length}개이며 ${s.worst.name}가 ${pct(s.worst.plPct)}로 가장 큽니다. ★는 관심목록입니다.`,
    nav: [{label: '포지션', icon: 'list', anchor: 'main', current: 'page'}, {label: '관심목록', icon: 'tag', anchor: 'main'}, {label: '주문', icon: 'dollar', anchor: 'main'}, {label: '리스크', icon: 'chart', anchor: 'main'}],
    table: {
      title: '종목 포지션',
      paging: 'all',
      // r2(ADR v2-0013): 칩은 많이 나온 통화 순, ★ 줄바꿈 방지, 좁은 폭(≤800px)에서는 종목+손익만 두고 나머지는 행 상세로 본다.
      filters: {by: 'frequency'}, keepMarks: true, priorityColumns: ['pl'],
      // r3(ADR v2-0014): 숨긴 열 값은 행마다 "나머지 열" 접기로 본다(rowDetails 대체). fold=false는 r2 입력(행 상세)을 재현한다.
      ...(fold ? {hiddenColumns: 'fold'} : {}),
      columns: [{id: 'symbol', label: '종목'}, {id: 'name', label: '이름'}, {id: 'price', label: '현재가'}, {id: 'qty', label: '수량'}, {id: 'value', label: '평가금액(₩)'}, {id: 'pl', label: '손익(P/L)', signTone: true}, {id: 'updated', label: '갱신 시각'}, {id: 'ccy', label: '통화'}],
      rows: s.ps.map(p => row(p, total)),
    },
    footer: {note: `© 2026 Meridian · 가상 종목과 가정 환율로 만든 시연 화면입니다 · 기준일 ${AS_OF}`},
  };
  // 위험 터미널의 과업은 손실 종목을 찾는 것이라 손실 종목 지표를 맨 앞에 두고 나머지 셋은 compact 로 낮춘다(Core KPI 위계, 시드 조립 규칙 v2-0004).
  // primary 는 추세선을 함께 그리는데 이 화면에는 시계열 원자료가 없어(스냅샷 하나) 쓰지 않는다. 없는 추세를 지어내지 않는다.
  if (kpis) content.kpis = [
    {label: '손실 종목', value: `${s.losers.length}/${s.ps.length}`, caption: `−8% 이하 ${s.deep.length}개`, deltaSentiment: 'bad'},
    {label: '평가금액', value: eok(s.value), unit: '원', caption: `가정 환율 · ${s.ps.length}종목`, emphasis: 'compact'},
    {label: '평가손익', value: pct(s.plPct), delta: (s.plKrw < 0 ? minus : '+') + eok(Math.abs(s.plKrw)), deltaDirection: s.plKrw < 0 ? 'down' : 'up', deltaSentiment: s.plKrw < 0 ? 'bad' : 'good', caption: '평균단가 대비', emphasis: 'compact'},
    {label: `${top[0]} 노출`, value: (top[1] / total * 100).toFixed(1) + '%', caption: `통화 ${s.ccyRows.length}개 중 가장 큰 비중`, emphasis: 'compact'},
  ];
  if (list) content.list = {title: '손실이 큰 종목', items: sorted.slice(0, 5).map(p => ({title: `${p.name} (${p.symbol}) ${pct(p.plPct)}`, description: `보유 ${num(p.qty, 0)}주 · 평균단가 ${money(p.ccy, p.avg)} · 현재가 ${money(p.ccy, p.price)}`, meta: `${AS_OF} ${p.time} · ${p.ccy}`}))};
  // r4(ADR v2-0017): 위험 시각화. 값은 위 원자료에서 계산한다(손으로 쓴 값 없음). dashboard-grid 전용(erp-workspace는 charts를 받지 않는다).
  if (risk) {
    const share = s.ccyRows.map(([k, v]) => [k, Math.round(v / total * 1000) / 10]), pls = s.ps.map(p => Math.round(p.plPct * 100) / 100);
    const fit = (hi, step) => Math.ceil(hi / step) * step;
    content.charts = [
      {kind: 'bars-h', title: '통화별 노출', caption: '평가금액 기준 비중(가정 환율)', unit: '%', labels: 'values', categories: share.map(x => x[0]), series: [{name: '비중', values: share.map(x => x[1])}], ...(axisFit ? {axis: {min: 0, max: fit(Math.max(...share.map(x => x[1])), 10)}} : {})},
      {kind: 'histogram', title: '손익률 분포', caption: `${s.ps.length}종목의 손익률(%) 분포, 손실 ${s.losers.length}개`, unit: '%', xLabel: '손익률(%)', yLabel: '종목 수', bins: 8, series: [{name: '종목', samples: pls}]},
    ];
    content.list = {title: '손실 상위 5종목', items: sorted.slice(0, 5).map(p => ({title: p.name, description: `${p.symbol} · ${p.ccy} · 손익 ${pct(p.plPct)}`}))};
    content.actions = [{label: '보고서 내보내기', variant: 'primary'}];
    content.description += ' 위험은 통화 노출과 손익 분포 두 그림으로 봅니다.';
  }
  if (rowDetails) content.table.rowDetails = s.ps.map(p => ({title: `${p.name} (${p.symbol})`, body: `평균단가 ${money(p.ccy, p.avg)} 대비 현재가 ${money(p.ccy, p.price)}로 ${pct(p.plPct)}, 평가손익 ${p.plKrw < 0 ? minus : '+'}${krw(Math.abs(p.plKrw))}입니다.`}));
  return content;
}
