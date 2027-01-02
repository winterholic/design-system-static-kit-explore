# MPP Wave C Explore (2027-01-02)

브랜치 `mpp/wave-c-2027-01-02` (origin/main e07ec55 기준, Core 2.2.4) · worktree `~/development/projects/dssk-split/explore-wc` · 앱 포트 4501, 형제 loopback stub 4838~4846.
`docs/evidence/`는 `.gitignore`가 무시하므로(이전 라운드와 같은 이유) 증거 문서는 `docs/` 바로 아래, 스크린샷은 `docs/screenshots/mpp-wc/`에 둔다.

## 0. 환경
- `vendor/core.tgz`는 `../core/release/core-2.2.4.tgz`(sha256 `4c083906…287a3c`)를 복사했다. `../explore/vendor/core.tgz`는 낡은 2.2.x라서 `Core tarball digest mismatch`로 빌드가 멈췄다(`verify:inputs`가 잡음). `site/`는 `../explore/site`를 복사했다(생성기가 공개 저장소에 없는 비공개 입력, 재생성하지 않음).
- Node v26.9.0(저장소 engines 22.x, 이전 라운드와 같은 한계). 브라우저는 Playwright의 Chrome for Testing headless만 썼다(사용자 화면 포커스 없음).
- e2e는 저장소에 Playwright 설정이 없어 임시 설정(`baseURL=APP_BASE_URL`, executablePath 지정)을 저장소 밖 scratchpad에 두고 썼다.

## 1. 기존 실패 정리

| 실패 | 원인 | 처리 |
|---|---|---|
| `explore-http-smoke` `/256개/` | 256 밖 8개는 `extendedDesignRefs()`: 대표 256개에 한 번도 안 나오는 테마 4개(precision, brutalist, retro, botanical)를 템플릿 2개씩 보여 주는 정당한 사례(`explore-featured.test`가 "정확히 미분 테마 + 8개 + 컴파일됨"을 검사). 목록 리드는 `curated + extended = 264`. | 숫자 하드코딩 대신 `curatedDesignRefs().length + extendedDesignRefs().length`로 계산. extended 8개의 Blueprint 정확 일치와 SVG 응답도 새로 검사. |
| `explore-http-smoke` 다음 단언 `210` | 팔레트 판정 수가 Core 팔레트 레지스트리(지금 245)를 따라가는데 210을 박아 둠. 이전 라운드 기록에는 없던, `/256개/`에 가려져 있던 두 번째 실패. | `listAllMaterials(listPlatformMaterials,'palette').length`로 계산(245). |
| `explore-fidelity:32` | 목록이 24개씩 쪽으로 나뉘고 추천 정렬이 이 사례를 10쪽에 둠. 옛 기대값은 첫 쪽에 있다고 가정. | 검색(`?q=pearl`)으로 찾게 바꿈. 단언 내용(카드에 내부 값이 안 보임, layout 인자 보존)은 그대로. |
| `explore-fidelity:100` | Studio가 소유자 앱으로 분리되어 링크가 같은 출처 `/studio`가 아니라 `http://127.0.0.1:4838/...`로 감. Explore에서 클릭해도 Studio 화면이 없음. | 클릭 대신 링크 origin이 Studio 소유자 origin인지, 링크의 `#d=` 토큰이 싣는 문서가 측정한 개정판 Blueprint와 같은지 확인. |
| `explore-studio-roundtrip` | 같은 이유(상대 `/studio` 기대 + Studio 화면 조작). | 링크 인자(template·palette·mode·layout)를 Core(`resetDocument`+`setAppearance`)로 다시 만들어 Explore가 내놓는 Blueprint·HTML과 같은 문서가 나오는지 확인. Studio에서 열어 내려받은 파일과의 비교는 Studio 저장소 몫(아래 확인 못함). |
| `previews-parity` | `scripts/lib/preview-requests.mjs`는 이 저장소에 존재한 적이 없음(`git log --all` 없음). Components 저장소 사본의 주석: "사례·타이포 요청은 옮기지 않음". 그 테스트의 부품 대조는 Explore에 `/components` 라우트도 `component` 견본도 없어(previews-data kind 집계에 없음) 죽은 검사. | Explore 소유 두 가지만 남김(대표 256 렌더 = 정적 견본 원본, 캐시 계약). 사례·타이포 견본 대조는 생성기가 없어 비어 있음(아래). |
| 추가 발견: `explore-workspaces` 카드 액션 2건 | 내 세로형 변경이 원인. 모든 카드가 `[data-preview=static] img` 하나씩이라는 단언이 세로형 카드의 390 견본을 못 셈. | 세로형은 390 견본을 센다고 갱신(계약 자체는 "카드마다 정적 이미지 하나, iframe 없음"으로 동일). |
| 추가 발견: `explore-components-home` | 모노리스 시절 파일: 옛 홈 화면, Components 명세·런타임, QA 조합 보기 검사. 분리 뒤 그 경로는 Explore에서 404이거나 소유자 origin으로 넘어감. Components 저장소에 같은 검사가 따로 있음. | Explore 소유 3건만 `explore-filters-detail.spec.mjs`로 남김(홈 307, 필터 복원, 상세·Studio 소유자 링크, `/combos` → QA 위임). 고치면서 찾은 Explore 결함 아닌 낡은 선택자: 후보 링크(`/explore/exhibits*`)가 "첫 디자인 카드"로 잡혀 404. |

기대값을 낮춘 것은 없다. 숫자는 출처에서 계산하게 했고, 소유 분리로 검사 대상이 바뀐 곳은 같은 보증을 Explore 경계에서 더 엄밀히 본다(위 표).

## 2. 장르·형태별 전시
작품 형태(`presentation.mjs`)는 그대로 두고 두 가지를 고쳤다.

### 2.1 세로형 작품을 세로 견본으로 (전시 결함)
- 전 (`before-auth-1440-y1900.png`): 로그인·회원가입 같은 세로형 55개가 1280x800 견본 한가운데의 작은 상자로 보였다. 카드에서 표시 배율 0.26(16px 글자 4.2px), 입력란이 읽히지 않음.
- 후 (`after-auth-1440-y1900.png`): 모바일 중심 16개와 같은 생산 방식(`scripts/fixture-mobile/produce.mjs`, 입력 digest 증분)으로 세로형 55개의 390x844 첫 화면을 찍어 카드에 쓴다. 카드 폭 336px에서 배율 0.86(16px → 13.8px), 390 화면 폭에서는 배율 0.92. 윗부분 390:600만 보이고 아래는 자른다(비례 왜곡 없음).
- 생산 결과: `새로 55, 유지 16, 전체 71`, 71개 webp 합 1.3MB(견본 1개 9~27KB). 같은 명령을 다시 돌리면 전부 유지(digest 증분). 단위 테스트가 manifest = `narrowDesignIds()`(모바일 중심 + 세로형)와 각 견본 390x844, 렌더 문서 digest 일치를 본다(낡으면 실패).
- 형태별 표시 요약: 고밀도 = 3열 폭의 1280 견본, 가로형 = 2열 폭의 1280 견본, 세로형 = 2열 폭의 390 견본, 모바일 중심 = 390 + 1280 나란히(390에서는 390 견본만). 후보: Meridian 고밀도 = 대표 장면 1054x658, Northline = 대표 + 모바일 첫 화면. 대표 장면·전체 작품·세부 1:1·모바일은 후보 상세의 4보기, fixture 상세의 폭·배율 칩으로 나뉜다(MPP-03에서 만든 것, 이번에 다시 실측: 스모크 `exhibit detail` 390/1440 통과).
- 한계: 세로형 견본은 첫 화면만이다. 390 폭 "전체 페이지" 견본은 만들지 않았다(기사 같은 긴 글은 3000px가 넘어 목록 카드에는 맞지 않고, 전체 보기는 상세의 390 iframe·1:1이 맡는다).

### 2.2 한 쪽의 카드 줄을 빈칸 없이 (전시 결함)
- 전 (`before-explore-1440-y1500.png`, `before-explore-1440-full.jpg`): 3열 카드(고밀도·모바일)와 2열 카드(가로형·세로형)가 6열 줄에서 3+2로 끝나 오른쪽 1열이 비고, 키가 다른 카드가 한 줄에 섞여 짧은 카드 밑이 휑했다.
- 후 (`after-explore-1440-full.jpg`, `after-explore-768-full.jpg`, `after-explore-390-full.jpg`): `packRows`(presentation.mjs)가 쪽(24개) 안에서만 다시 늘어놓는다. 줄의 첫 카드는 남은 것 중 가장 앞의 것, 나머지는 같은 종류(넓은 것 / 가로형 / 세로형)에서 먼저 채우고, 짝 없는 넓은 카드는 맨 뒤로 보낸다. 쪽 사이 순서와 DOM 순서(= 화면 순서)는 유지된다. 단위 테스트가 200가지 무작위 쪽에서 카드 보존, 미완성 줄 ≤ 2, 넓은 카드는 넓은 카드끼리만을 본다. 브라우저 스모크가 실제 1440 첫 쪽에서 덜 찬 줄이 마지막 줄 말고 1개 이하인지 본다.
- 768(2열)은 같은 배열에서 세로형이 한 칸씩, 고밀도·모바일이 한 줄 전체로 나온다. 390은 한 열.

### 2.3 하지 않은 것
- "등록 장르"는 후보 2개(금융/운영, 브랜드/에디토리얼)의 `genre` 문자열뿐이고 fixture 264개에는 장르 필드가 없다. 커머스·SaaS·개발자 도구 등은 템플릿·페이지 유형으로 묶일 뿐이라 장르별 별도 전시는 만들지 않았다(없는 장르 데이터를 만들지 않음). 형태(고밀도/가로/세로/모바일)로 갈라 전시한다.
- 고밀도 fixture 59개는 390 화면에서도 1280 견본을 0.28배로 본다(16px → 4.5px). 390 견본을 더할 수 있으나 59개 더 커밋해야 해서 이번에는 상세의 폭 칩(390)에 맡겼다. 남은 것.

## 3. 작품 감사 (이미지를 직접 열어 본 관찰, 미감 승인 아님, 상태는 visual-review 대기 그대로)
근거: `exhibits/flagship-candidates/<id>/preview-desktop-view.jpg`, `preview-desktop-full.jpg`, `preview-mobile-view.jpg`, 계측 스크립트(아래 수치).

### 3.1 Meridian (금융/운영, 가로 고밀도)
| # | 결함 | 근거 | 구분 |
|---|---|---|---|
| M1 | 지표 4개가 같은 크기·같은 표면이라 과업(손실 종목 찾기)의 첫 신호가 평가금액과 같은 무게 | preview-desktop-view.jpg y=153~311 | **입력으로 고침**: 손실 종목을 첫 칸으로, 나머지 셋 `emphasis: compact`. 실측: standard 29.4px, compact 28px로 1.4px 차이뿐이라 위계는 약함 → Core 요청 C1 |
| M2 | 히스토그램 막대가 한 색이라 손실 구간(음수)이 안 보임. x축 눈금(-15,-5,5,15,25)이 막대 9개의 경계와 어떻게 대응하는지 알 수 없음 | preview-desktop-view.jpg y=430~700 | Core 요청 C2 |
| M3 | 손실 상위 5종목 목록의 −13.86% 같은 값이 보조 글자색이라 손실이 색으로 구별되지 않음(표에서는 +5.78%에 의미색이 있음) | preview-desktop-view.jpg 손실 패널 | Core 요청 C6 |
| M4 | 보이는 텍스트 118곳 중 11px 미만 30곳(최소 9.7px): rail 라벨, 지표·차트 보조 글 | 계측(1440 첫 화면) | Core 요청 C3 |
| M5 | 390: rail이 위쪽 아이콘 줄로 바뀌어 3개는 라벨 없이 아이콘만 | preview-mobile-view.jpg | Core 요청 C3에 포함 |
| M6 | 390 문서 7,375px(표 행이 카드 하나씩) | browser-report.json | 기존 gap(TG-19), 변화 없음 |
| 양호 | 어두운 터미널, 숫자 우측 정렬, 지표→분포→손실 목록→표 위계. 템플릿 랜딩 느낌 아님. 가상 종목·가정 환율을 숨기지 않음 | | |

### 3.2 Northline (브랜드/에디토리얼, 가로형)
| # | 결함 | 근거 | 구분 |
|---|---|---|---|
| N1 | "전체 프로젝트" 표 헤더 "성과" 아래 "설계 이도윤"(담당자) — 열 이름과 값 불일치(MPP-03 N5) | preview-desktop-full.jpg y=1990~2335(전) | **고침**: result에 성과 문구 6개(히어로 글과 모순 없음). 담당자 표기가 사라져 메뉴 "프로젝트 목록·크레딧"을 "프로젝트 목록"으로. 같은 기록의 헤더는 Core 작업 표 재료가 "성과"로 고정(`page-content.mjs:998`)이라 입력만으로 헤더를 바꿀 수는 없음 |
| N2 | 첫 화면에 건축 이미지가 없고 글뿐(작업은 y≈1000에서 시작) | preview-desktop-view.jpg | Core 요청 C4 |
| N3 | 마스트헤드(#D9D9D9)와 히어로 면 사이 가로 이음매(1440 y≈207, 390 y≈165) — 이번에도 그대로 보임 | preview-desktop-view.jpg, preview-mobile-view.jpg | Core 요청 C5 |
| N4 | 히어로 본문 글자색이 옅은 회색이라 대비가 약해 보임(값은 재지 않음) | preview-desktop-view.jpg | 확인 필요(대비 수치 미측정) |
| N5 | 마무리 띠 오른쪽 버튼 줄이 글 줄과 세로 중심이 같으나 띠 위아래 여백이 넓어 허전함 | preview-desktop-full.jpg y=2260~2527 | 관찰 |
| N6 | "선별한 작업"과 오른쪽 설명 글의 기준선이 7px 어긋남 | preview-desktop-full.jpg y=935~943 | Core 요청 C5에 포함(섹션 머리 정렬) |
| 양호 | 세리프 워드마크·쌍선·중앙 히어로, 자리표시 도형을 사진처럼 꾸미지 않음, 푸터에 가상임을 밝힘 | | |

### 3.3 재생성 (Core 2.1.0 → 2.2.4)
- 기존 산출물은 Core 2.1.0(digests.json)이었다. 고정 Core 2.2.4에서 `generate.mjs`를 그대로 돌리면 Meridian은 HTML이 CSS 한 줄만 다르고(digest `e9f8c1f9…` → `661dfac9…`) 블루프린트는 같았다.
- **Northline은 같은 입력에서 시각이 바뀌었다.** 조화 1순위가 `graphite-mono`에서 `cool-gray-studio`(복숭아색 배경, canvas `#F5EAE5`)로 바뀌었는데 이것은 r4 결정이 "배경이 복숭아색이라 건축 톤과 어긋남"으로 기각한 방향이다. 대안 1(magazine)도 베이지 배경에 작업 자리가 물결선 무늬라 건축 작업 구도가 사라졌다. 같은 재료 ref를 `selection: independent` + `pick`으로 고정하면(`style-context:studio`, `palette:graphite-mono`, `doc-exp-mixed-serif`, `hairline-panel`, `plain-canvas`, `still`, `fine-editorial`) Core 2.1.0 산출물과 HTML이 같고(CSS 한 줄 차이) canvas도 `#DADADB`로 돌아온다. 이 고정은 r4 결정을 보존하는 것이다(`record.json` decisions에 기록). 이 현상은 Core 요청 C7.
- 캡처(jpg) → webp 파생 → browser-report.json → digests.json → provenance·input·compile-manifest 모두 다시 만들었다. `generate.mjs --verify`: `verify … 일치` 2/2. `derive-previews.mjs --check`: 전부 `=`. 캡처는 1440·768·390 넘침 0, 콘솔 오류 0, axe 위반 0(report). outputDigest가 바뀌었으므로 후보 상태는 visual-review 대기로 유지한다(승인 없음).
- `alternatives/`(비교용, HTML은 gitignore)는 이번에 다시 생성하지 않았다. `alternatives.json`의 digest는 2.1.0 기준 그대로다.

## 4. Core 요청 (Core 저장소는 수정하지 않았다)
- **C1 (KPI 위계)**: `emphasis: compact`가 `standard`와 1.4px(28px vs 29.4px)만 다르다. 카드 표면·굵기·색의 차이가 있는 `emphasis`(또는 경고 지표용 `primary`를 추세선 없이 쓸 수 있는 변형)가 필요하다. 현재 primary는 추세선을 강제해 시계열이 없는 스냅샷 화면에 못 쓴다(근거: `card.mjs` forbidden `KPI_*`, `page-content.mjs:339` 시드 조립 전제).
- **C2 (히스토그램)**: 음수 구간을 다른 토큰 색으로 칠하는 옵션, 눈금이 막대 경계와 대응하도록 bin 경계 표기(기존 TG-25 재확인).
- **C3 (밀도 하한)**: 고밀도 화면의 최소 글자 11px(가능하면 12px) 계약. 1440에서 11px 미만 30곳(최소 9.7px), 390에서 rail 라벨이 아이콘만 남음.
- **C4 (Northline 첫 화면 시각 무게)**: 작업 이미지(또는 자리표시 도형)를 첫 뷰포트에 들이는 히어로 변형이 필요한지 확인.
- **C5 (마스트헤드↔히어로 이음매, 섹션 머리 정렬)**: 두 면의 배경 토큰 관계가 이음매를 만든다(1440·390 모두 확인). 섹션 머리 제목과 오른쪽 설명의 기준선을 맞추는 규칙.
- **C6 (목록 재료의 손실 색)**: 위험 목록(list)의 항목 값에 `deltaSentiment` 같은 의미색 입력이 없다. 손실 −13.86%가 보조 글자색이다.
- **C7 (조화 순위·팔레트 색조 변화)**: 같은 질의·입력(`건축 스튜디오 에디토리얼 포트폴리오 라이트 절제된 세리프`, `selection: harmonious`, alt 0)이 2.1.0에서는 studio/graphite-mono(회색), 2.2.4에서는 studio/cool-gray-studio(복숭아색 배경)를 고른다. 또 조화 경로의 `graphite-mono`는 canvas `#F3EBE3`(베이지)로 나오는데 `independent` + `pick`의 `graphite-mono`는 `#DADADB`(회색)이다. 같은 팔레트 id가 경로에 따라 다른 색을 내고, 팔레트 이름(cool-gray·graphite)과 색(복숭아·베이지)이 어긋난다. 릴리스 사이에 조화 순위가 바뀌면 고정된 결정이 깨지므로 변경 기록 또는 고정용 공개 옵션이 필요하다.

## 5. 검증 (fresh, 운영 빌드 4501, 2027-01-02)
| 명령 | 결과 |
|---|---|
| `npm run verify:inputs` | `{"coreSha256":"4c083906…287a3c","prepared":362,"additional":7,"verified":true}` |
| `npm --workspace apps/web run typecheck` | exit 0 |
| `npm test` | `ℹ tests 23 / pass 23 / fail 0` (이전 22 + `packRows` 1. 390 견본 테스트는 세로형 55개 포함으로 확장) |
| `npm run build` (형제 origin loopback 지정) | `✓ Compiled successfully`, `Generating static pages (927/927)` |
| `node --experimental-strip-types scripts/explore-browser-smoke.mjs http://127.0.0.1:4501 <Chrome for Testing>` | `"passed": 16, "failed": 0` (기존 14 + 세로형 390/1440 2개) |
| `node --experimental-strip-types scripts/explore-http-smoke.mjs http://127.0.0.1:4501 --configured` | `"passed": 7, "failed": 0` (기존 실패 2건 해소) |
| e2e `explore-fidelity explore-studio-roundtrip previews-parity explore-workspaces explore-filters-detail` | `18 passed` (fidelity 7, roundtrip 1, parity 2, workspaces 5, filters-detail 3) |
| `generate.mjs --verify` / `derive-previews.mjs --check` / `produce.mjs`(재실행) | 일치 2/2 / 전부 `=` / `끝: 새로 0, 유지 71, 전체 71` |
- e2e 전체(`material-explorer-studio.spec.mjs`, 41개)는 돌려 보았고 **통과 24, 실패 17(마지막 1개는 4분 걸려 중단)**. 통과한 것은 Explore 필터·비교 목록 계약(1280/390 각 12)이고, 실패한 것은 (a) `compare=chart`가 차트 소유자(4839)로 위임되어 Explore에 `compare-results`가 없는 비교 6종·선택 두 결과 검사, (b) `/studio`가 Studio 소유자(4838, loopback stub은 빈 페이지)에 있어 Studio 화면을 조작하는 검사다. 전부 소유자 분리 이후 Explore에서 실행할 수 없는 모노리스 시절 검사이며 이번 변경과 무관하다(이전 라운드에서도 중단). 정리(삭제·이관)는 Studio·Data Viz 저장소의 같은 검사 유무를 확인한 뒤 결정해야 해서 손대지 않았다.

## 6. 확인 못함·남은 것
- 확인 못함: Studio 소유자 앱을 띄운 실제 왕복(링크 → Studio → 내보내기 파일 비교). 이번에는 링크 인자가 같은 문서를 만드는지까지만 확인했다.
- 확인 못함: `prepare:core`(이 저장소에 스크립트 없음), 비공개 소스 토큰이 없어 같은 바이트 재현(pack)은 하지 않음. Core 고정은 `CORE-PIN.json`·`MIGRATION-RECEIPT.json`의 sha256과 `verify:inputs`로만 확인.
- 사례·타이포 견본 대조(`site/previews`의 platform 6, type-system 12 등)는 요청 생성기가 없어 어느 저장소에서도 검사되지 않는다. 생성기를 되살릴 때까지 비어 있다.
- 다른 OS·폰트, 사람 시각 검수, 스크린리더, 고밀도 fixture의 390 견본, 264개 fixture 전수 감사는 하지 않았다. 최대 상태는 visual-review 대기다.
- Northline 히어로 글 대비(N4)는 수치를 재지 않았다.
