# Exhibition V2 — 실제 사용 가치와 디자인 경쟁력의 증거
2026-12-28 · 사용자 피드백 기반 설계 정본, 구현/시각 승인/운영 반영 미완료.
[Composition System V2](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/COMPOSITION-SYSTEM-V2.md) · [Benchmark](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/composition-v2/BENCHMARK.md) · [Component Marketplace V2](https://github.com/winterholic/design-system-static-kit-components/blob/main/docs/COMPONENT-MARKETPLACE-V2.md).

## 1. 제품 목표와 현재 문제
사용자가 실제 결과를 보고 '이 툴킷으로 이 정도 디자인을 만들 수 있구나, 나도 써보고 싶다'고 판단할 수 있어야 한다. 사용자 피드백은 현재 결과물의 낮은 시각적 완성도 및 실용성에 대한 불신이다. README의 256개, 16 page types, 54 themes, 40 domains(2.0.0 기준)는 운영 버전과 현재 품질을 보증하지 않는다. 이전 개선의 존재, 컴파일/Chromium 통과, 이미지 개수, 고품질이라는 이름은 실제 미감 승인 증거가 아니다. 운영 전체를 아직 직접 감사하지 않았으므로 원인 단정 금지.
Explore는 작품 전시·선택·재현, QA는 테스트·증거, Studio는 편집·export. 테스트를 위한 합성 조립물을 대표 작품으로 보여주는 것을 중단한다. 기존 URL, Blueprint 및 검증 fixtures는 보존. 갤러리 UI의 화장만으로 문제 해결 금지.

## 2. 콘텐츠의 세 계층
| 계층 | 목적 | 공개 조건 |
|---|---|---|
| Technical fixture | 호환성, 조립, state, regression | QA/기술 탭; 검증 범위 명시, 작품처럼 홍보 금지 |
| Design study | 레이아웃·재질·미디어·표현 탐색 | 연구 목적/가설/한계/상태 명시, 독립적인 작품 승인 아님 |
| Flagship | 실제 상용 UI 수준의 완성 경험 | 실제 화면·과업·모바일·소스·권리·독립 시각 승인 모두 필요 |
상태 proposed, building, technical-pass, visual-review, needs-revision, approved, published, archived, withheld. Fixture가 자동으로 flagship 승격되는 경로 없음. 이전 공개 품질 미검증 항목은 legacy gallery로 분리하되 원본 링크 유지. 운영 감사와 새 전시 확보 전에 전체 삭제 금지. 새 flagship이 없으면 '검증 중' 정직한 상태를 보이고 낮은 품질의 수로 공백을 채우지 않는다.

## 3. Flagship 제작 브리프와 포트폴리오
최초 대상은 benchmark T01~08 중 유효한 결과 및 추가 독립 기획. 특정 도메인 하나에 몰지 않고, 실제 사용자의 목적이 있는 경험을 만든다. 8개는 검증 과업의 수이지 출시 수량 목표가 아니다. 
| 장르 | 기대 수준 | 실제 기능·콘텐츠 | 흔한 실패 |
|---|---|---|---|
| 프리미엄 커머스 | 사진, 제품 비례, 브랜드 타입의 정교함 | 탐색/상세/옵션/장바구니 mock, 실제 상품 정보 | 일반 랜딩에 상품 카드만 넣음 |
| 금융/운영 | 높은 정보 밀도, 빠른 스캔, 수치 정확성 | 필터/정렬/상세/빈 상태·음수·긴 자료 | 모든 KPI에 동일 카드와 장식 |
| 창작 도구 | canvas, timeline, inspector의 기능적 관계 | 선택/편집/undo/키보드 대안 | 대시보드 모양의 가짜 편집기 |
| 브랜드/에디토리얼 | 목적 있는 시각 구성, 독립된 정체성 | 작품 목록/상세/탐색/모바일 크롭 | hero+3 cards 반복 |
| AI 워크스페이스 | 대화/작업 흐름 중심, 상태 이해 | citation/tool/error/stream/stop mock | badge와 카드가 대화 흐름 지배 |
| 감성/몰입 | 독창적인 예술 방향과 서사 | 상호작용, 건너뛰기/재생/저감 모션 | 장식이 행동을 방해하거나 감성 삭제 |
| 모바일 | 화면·터치·안전 영역의 실질적 설계 | 탐색/뒤로/필터/상태 유지 | 데스크톱의 단순 축소 |
| 공공/교육 | 명확한 이해와 오류 복구, 신뢰 | 입력·확인·오류·긴 한글·키보드 | 불필요한 대시보드 UI |
각 브리프에 전문적인 실제 외부 참고 사례 3개 이상(가능한 경우), 비교 과업/품질 수준, 권리/날짜/전이 원리, 목표 디자인 및 여러 구도 후보를 기록. 외부 사례를 우리 결과로 전시하거나 무단 복제하지 않는다. 표본은 실제 상용 수준을 목표로 하지만 가상 브랜드 및 local fixtures를 사용하며 live backend/결제/AI 호출로 오인되지 않게 한다.

## 4. 전시 승인 규약
G0 provenance: source/asset/license, exact catalog refs 및 adapted/forked/custom 영역, generation/tool/effort, fixed inputs.
G1 technical: build/replay, actual browser behavior, console/overflow, keyboard/focus, reflow/accessible labels/contrast, responsive state, rights/security. mock은 명시.
G2 design intent: 실제 과업을 쉽게 수행, 내용 우선순위, 브랜드 일관성, 적절한 반응형 구조. 사용자 경험의 목적을 보여줄 수 있는 전체 화면.
G3 visual: 실제 스크린샷 및 브라우저 검토, 구도·비례·타입·색·재질·이미지·여백·디테일·모션. 전문 사례와 같은 장르 기준 비교, 단순 복제 불가. 같은 shell을 색만 바꾼 결과를 여러 flagship으로 인정하지 않는다. 인간의 독립 검토 필요, AI-only 점수로 미감 승인 금지. 취향 이견과 수정 전후 기록.
G4 practical: 실제 사용자 과업, source export/replay, Studio의 지원 가능한 범위, 명확한 사용 지침. Strict는 기존 Blueprint를 제공; Flexible/Creative는 source/asset/runtime/manifest와 edit coverage, 일부 read-only라면 그대로 표시. 전체 Blueprint 편집 보장 금지.
G5 publish: production digest가 evidence와 동일, desktop/mobile preview가 실제 결과와 일치, 링크/다운로드/Studio 이동 smoke. 리뷰/권리/버전 변경 시 stale 상태. 모든 gate 통과 전 flagship 금지. 품질이 낮으면 전시를 줄이는 것이 정상.

## 5. 갤러리 UX와 메타데이터
작품을 먼저 크게 탐색, 실제 전문 서비스 수준의 결과를 볼 수 있도록 preview chrome 최소화. 기본 목록은 승인 flagship, 별도 studies/technical/legacy. 장르·과업·표현·기기·편집 가능성·mode로 필터. 검색이 결과를 숨기거나 중복 표출하지 않는지 확인. 상세: full-page / viewport / mobile / interactive preview, 주요 과업 흐름, 디자인 의도와 결정, 사용 재료(정확한 링크), custom 영역과 이유, 구현/권리, 실제 검증 결과, export, Studio의 실제 편집 가능 범위. 필터/scroll 복귀, keyboard, lazy image, 실패 fallback. 썸네일을 별도 디자인으로 꾸며 원본 결함 숨기기 금지.
Proposed ExhibitRecord: {id,revision,kind,status,title,briefRef,intent,domain,modeByRegion,sourceDigest,catalogDigest,assetRefs,materialRefs,customRegions,editCoverage,previewRefs,viewport/stateEvidence,taskEvidence,reviewRefs,approval,legacyRefs,releaseDigest}. 실제 schema는 Core contract 및 Explore 현행 코드 감사 후 확정. 데이터 source는 pin하고 static shards/manifest로 제공. 전체 메타를 첫 번들에 넣지 않음. Untrusted creative preview는 격리 검증 전 공개 실행 금지.

## 6. 역방향 개발 및 비교 실험
기획 → 목표/레퍼런스 → AI 설계/제작 → 실제 화면 비교 → 부족한 능력 분류 → 재료/조립/하네스 보완 → 재검증 → 승인 전시. 단순히 좋은 작품을 수동 구현하고 '툴킷이 만든 결과'라고 주장하지 않는다. Strict/Flexible/Creative/Hybrid 각각 실제 사용 범위를 기록하고 자유 코드 기준과 비교. 예시물에 필요한 새 코드의 project-local extension은 허용하지만 등록 재료인 것처럼 표시하지 않는다. 재사용 가치가 검증되면 Component V2의 승인 절차로 승격.
Gap record: exhibit/brief/revision, expected experience, actual evidence, tried material refs, gapType(material/layout/adapter/intent/assets/interaction/critique/deploy), proposed fix, owner, acceptance, retest. Root-cause 구분 없이 기존 결과에 꾸밈만 반복하지 않는다. 실제 조립 제약이 주원인인지 benchmark로 확인. 자유 코드가 더 좋으면 인정한다.

## 7. 실행 패키지
EV2-00 실제 운영 URL/배포 digest/main/build inputs 비교, 전체 전시 inventory, 이미지/실제 페이지/모바일/manifest 확인. EV2-01 기존 분류와 공개 승인 정책, legacy 보존. EV2-02 benchmark 대상 브리프/에셋/과업 및 독립 리뷰. EV2-03 2개 대표 과업의 end-to-end 제작과 export; 부족한 재료/조립 gap 반환. EV2-04 검증된 결과만 flagship, gallery UX 및 모드별 편집 경로. EV2-05 나머지 장르 확대, 실제 출시 smoke/replay, 재검수 및 큐레이션. 모든 상태 TODO. Core CV2-A00/A04/A08/A10 연동. 제품 코드/배포 변경은 이 문서 반영 범위 외.
