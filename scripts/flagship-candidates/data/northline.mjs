// T04 Northline 건축 스튜디오의 콘텐츠. 가상의 스튜디오·프로젝트·인물이다. 사진은 없다: 이미지 자리는 주제 중립 도형 무늬(visual: pattern)와 대체 글이 있는 자리표시자(ADR v2-0008)이고 사진 크레딧은 쓰지 않는다(찍은 사진이 없으므로).
// result 는 Core 작업 표의 "성과" 열이다. 담당 설계자(크레딧)를 넣으면 헤더와 값이 어긋난다(MPP-03 N5). 성과는 이 작품 소개 글과 모순되지 않는 가상의 결과다.
const WORKS = [
  ['호반 주택', '개인 주거', '2026', '주거 설계', '겨울 오후 3시까지 직사광', '호수를 향해 지붕선이 두 번 꺾인 목구조 주택의 남서측 외관', '호수 쪽 남서 입면'],
  ['달빛 도서관', '성북구', '2025', '문화시설', '열람실 자연광 확보', '노출 콘크리트 열람실 천창으로 들어오는 오후 빛', '열람실 천창'],
  ['골목 안 작업실', '목공 협동조합', '2025', '리노베이션', '기존 벽돌 벽 보존', '벽돌 창고를 개조한 작업실 내부와 목재 작업대', '작업대와 벽돌 벽'],
  ['피오르 별채', 'Fjord Stay', '2024', '숙박', '경사지 절토 최소화', '경사지에 놓인 검은 목재 별채의 정면', '경사지 정면'],
  ['연남 상가주택', '개인 주거', '2023', '복합 용도', '상가·주거 동선 분리', '1층 상가와 위층 주거가 겹친 입면', '겹친 입면'],
  ['강당 증축', '한솔중학교', '2022', '교육시설', '교사와 강당을 잇는 외부 계단', '기존 교사와 증축 강당 사이의 외부 계단', '외부 계단'],
];
export function northlineContent({featured = true} = {}) {
  return {
    name: 'Northline',
    nav: [{label: '작업', icon: 'image', anchor: 'work'}, {label: '프로젝트 목록', icon: 'list', anchor: 'index'}],
    title: '빛과 하중이 이야기하는 건물',
    dateline: '오슬로 · 서울 · 건축 스튜디오', // 제작 메타(정적 데모) 대신 사용자 콘텐츠에 맞는 띠 문구(ADR v2-0014)
    description: '오슬로와 서울 · 주거, 문화시설, 리노베이션 · 2011년부터',
    hero: {
      eyebrow: '건축 스튜디오',
      title: '북쪽 빛을 따라\n짓는 집',
      body: "대표 프로젝트 '호반 주택'은 북향 대지의 낮은 해를 끌어들이기 위해 지붕선을 두 번 꺾고, 거실 깊이를 6.4미터로 줄여 겨울에도 오후 세 시까지 직사광이 바닥에 닿게 했습니다. 구조는 목구조와 노출 콘크리트 슬래브를 섞어 외벽 두께를 280밀리미터로 맞췄고, 시공 중 변경된 창호 위치도 도면에 그대로 반영했습니다.",
      facts: [{value: '23', label: '준공 프로젝트'}, {value: '6.4m', label: '호반 주택 거실 깊이'}, {value: '280mm', label: '외벽 두께'}],
      decoration: 'none',
      action: {label: '프로젝트 문의', variant: 'primary'},
      secondaryAction: {label: '작업 보기', href: '#work', variant: 'secondary'}, // r4: 기본 ghost(밑줄 글자)는 주 버튼과 모양이 달라 secondary(같은 알약)로 맞춤,
    },
    works: WORKS.map(([title, client, year, kind, result, alt, caption]) => ({title, client, year, kind, result, visual: 'pattern', mediaAlt: alt, mediaCaption: caption})),
    footer: {note: '© 2026 Northline · 가상의 스튜디오와 프로젝트로 만든 시연 화면입니다'},
    cta: {title: '대지를 먼저 보여 주세요', body: '주소와 예산 범위를 알려 주시면 영업일 사흘 안에 첫 답을 드립니다.', action: {label: '상담 요청', variant: 'secondary'}} // r4: 어두운 띠의 primary는 회색 채움+어두운 글자(대비 약 4.9:1)라 secondary(어두운 채움+밝은 글자, 약 13:1)로 바꿈. 대가: 주 행동 강조가 윤곽선으로 약해짐,
  };
}
