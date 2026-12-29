# Flagship 후보 제작 증거 (EV2-00, EV2-03)

2026-12-29 · 브랜치 `v2-flagship`. 상태: 후보 2개 모두 `visual-review`(사람 검수 대기). **승인·공개 flagship은 0개**이며 AI 관찰은 승인 근거가 아니다. 기준: [EXHIBITION-V2.md](EXHIBITION-V2.md).

## 1. EV2-00 감사(짧게)

- 현재 전시 inventory(코드 기준, `apps/web/lib/api/preview-recipes.mjs`): curated 256 + extended 8 = **264개**, 템플릿 85종. 모두 Core 카탈로그 조합으로 컴파일한 기술 fixture이며 사람 시각 승인 기록이 없다. 상태 체계로는 `technical-pass` 이하로 분류해야 하고 flagship이 아니다.
- 운영 대조: 운영 `/explore`는 응답 200이고 본문에 '완성 화면 264개'가 있어 main 코드의 264와 수가 같다. 운영 배포 digest·빌드 커밋은 응답에 노출되지 않아 **확인 못함**(배포 일치 주장 불가). 확인일 2026-12-29.
- 빌드 입력: `verify:inputs` 통과(prepared 362, additional 7, coreSha256 e895e00d…). 이 입력의 Core는 2.0.0 tarball이며 `./compose`가 없다. 후보 제작은 Core main 2.1.0(커밋 `0aa6d31f`)을 따로 `npm pack`해 사용했고 앱의 Core 의존은 바꾸지 않았다.
- legacy/studies 분리 계획(미구현, 삭제 없음): 기존 264개는 URL·Blueprint를 유지한 채 `/explore`에서 'technical fixture' 섹션으로 내리고 기본 목록은 승인 flagship만 둔다(현재 0개). 이번 변경은 `/explore` 맨 위에 '검증 중' 상태와 후보 섹션을 추가하고 리드 문구를 '기술 fixture'로 고친 것까지다. 실제 분리(경로·필터·e2e 갱신)는 EV2-01 몫이라 미완료.

## 2. 후보 2개

### Meridian 포지션 위험 터미널 (`meridian-risk-terminal`, 과업 T02)

- 상태 `visual-review`, outputDigest `0f6fd95d49b5c6a476f0e6ae0bc4ac1b6cf55eace05a90001620f9936be0c438`, check pass, quality pass 100(자동 점검, 미감 점수 아님).
- 입력: `exhibits/flagship-candidates/meridian-risk-terminal/input.json`, 콘텐츠 원본 `scripts/flagship-candidates/data/`. 상세와 미리보기: `/explore/exhibits/meridian-risk-terminal`.
- custom 영역: **0개**. 툴킷 밖에서 손댄 영역 0: 산출 파일을 후처리하지 않았고 content·structure·재료 선택은 Core compose 입력이다. 입력 콘텐츠 자체(가상 종목·문구)는 사람이 쓴 데이터다.

**S1–S6 사용 재료(exact ref)**

| 종류 | id | revision | digest | 선택 경로 |
|---|---|---|---|---|
| style-context | `style-context:ledger` | 0.1.0 | `sha256:7e6c0307481d53b51aa717571c2cba55c77b56cc52f1e13538362a50c1a78654` | harmony:direction |
| palette | `palette:blueprint-tech` | 0.1.0 | `sha256:36e2a5085b00a7b9b7939587108680e9cdc05ddb54d073160f13e022dd39ae4c` | harmony |
| type-system | `type-system:work-insight` | 0.1.0 | `sha256:ab31f4de162708c8deb2a936d56657e550817e71b539c2685ca5b00d11dacce0` | harmony |
| surface | `surface:hairline-panel` | 0.1.0 | `sha256:2bb759bd1137023cd72c2366de162050bfd4ca94c2272ad51d9530d15fd03067` | harmony |
| background | `background:plain-canvas` | 0.1.0 | `sha256:404aa39674fcb5f3011157c761db7b57daeff6cf8af20ba3b9ca4c5b99a3b172` | harmony |
| motion | `motion:snappy` | 0.1.0 | `sha256:58e6f62b325fcc5ad039d7264c5e22af875b8cedc589aff66dfc8db1a0e82caf` | harmony |
| media | `media:square-tech` | 0.1.0 | `sha256:10ba344a813c99615b90c3feb6197649d43054498ed0a7250152af4ff207c7a7` | harmony |
| axis-value | `axis-value:mode.dark` | 0.1.0 | `sha256:d629cf7b1717d7788a0fdf3539cc991b7fff870ec6facb5374f6f5a43bad771d` | harmony:explicit |

조립이 끌어온 구성 재료(id만 기록, revision·digest 확인 못함 = TG-14): subtoken-set:data-dense, family:dense-enterprise, purpose:card.kpi, purpose:table.business.

렌더 revision: blueprint에 기록 없음(확인 못함, TG-15). contract 1.3.0, catalog 2.7.0, catalogDigest `f063371eaba04509a8ec812e625b177dbf4011a029acb8ac649826c9f3e07b65`.

**결정 기록**

- 시각 방향: 선택 조화 대안 1(style-context:ledger, palette:blueprint-tech). 대안: 1순위 insight/ocean-cool: 아이콘만 있는 좁은 rail과 선명한 파란 강조 / 대안 2 wine, 대안 3 cafe: 질의 분위기(정밀·차분)와 이름이 어긋나 제외(화면은 열람하지 않음). 이유: 1440에서 글자 라벨이 있는 rail과 중립 다크가 터미널 톤에 가장 가까워 보였다. 취향 판단이며 독립 검수 전이다.
- 구조: 선택 erp-workspace + KPI 4 + 표 30행(paging all) + 행 상세. 대안: 라이트 질의에 KPI 대신 위험 목록(list)을 둔 구성 / 행 상세를 뺀 같은 방향(1741px, 정렬 화살표 유지). 이유: 행 상세는 JS 없이 실제로 동작하는 유일한 상세 경로라 택했다. 대가로 문서가 6898px로 길어지고 상세에 표 값이 중복되며 정렬 화살표가 사라진다.
- 콘텐츠: 선택 가상 발행사 30개, 가정 환율, 합계는 코드에서 계산. 대안: 실존 종목명 사용(시세를 지어내게 되어 제외). 이유: 실존 종목에 가짜 시세를 붙이지 않고 숫자가 서로 맞게 하려는 것.
- 표 열: 선택 8열(비중 열 제외). 대안: 9열. 이유: 툴킷 표가 최대 8열이라 9열 입력은 거부됨(P_PAGE_CONTENT).

**제작자 관찰(승인 아님)**

- 1440px: 왼쪽 rail, 지표 네 개, 30행 표가 한 화면 흐름으로 이어짐. 행 간격이 고르고 숫자 열 정렬은 깔끔함. 통화 칩에 EUR GBP HKD JPY만 있고 USD·KRW가 없음. 손익 부호가 색이 아니라 글자로만 구분됨.
- 768px: 표가 내부 가로 스크롤이라 손익 열이 첫 화면 오른쪽 밖으로 밀림. ★이 종목 코드 위로 줄바꿈되어 행이 높아짐.
- 390px: 상단 내비가 가로로 정리되고 지표는 2열. 표 내부 스크롤로 손익 열은 화면 밖. 표와 상세를 합쳐 문서가 13779px.

**브라우저 검증**(`browser-report.json`)

| 폭 | 문서 높이 | 가로 넘침 | 콘솔 오류 |
|---|---|---|---|
| 1440 | 6898px | 없음 | 0 |
| 768 | 12160px | 없음 | 0 |
| 390 | 13779px | 없음 | 0 |

axe 위반: heading-order(moderate) 1곳, 통과 규칙 47. Tab 12회 동안 서로 다른 초점 요소 12개. 수동 접근성·대비·확대·감소 모션 점검은 하지 않았다.

### Northline 건축 스튜디오 (`northline-architecture`, 과업 T04)

- 상태 `visual-review`, outputDigest `b649fcba1c66dbc5b8ced55670f2417d974060188c426e0eeff650f6e2273f92`, check pass, quality pass 100(자동 점검, 미감 점수 아님).
- 입력: `exhibits/flagship-candidates/northline-architecture/input.json`, 콘텐츠 원본 `scripts/flagship-candidates/data/`. 상세와 미리보기: `/explore/exhibits/northline-architecture`.
- custom 영역: **0개**. 툴킷 밖에서 손댄 영역 0: 산출 파일을 후처리하지 않았고 content·structure·재료 선택은 Core compose 입력이다. 입력 콘텐츠 자체(가상 종목·문구)는 사람이 쓴 데이터다.

**S1–S6 사용 재료(exact ref)**

| 종류 | id | revision | digest | 선택 경로 |
|---|---|---|---|---|
| style-context | `style-context:studio` | 0.1.0 | `sha256:bc8d8eb299af3c0e1e9467787c9476baf072f0941621fa6263c2cad0d136e6e4` | harmony:direction |
| palette | `palette:graphite-mono` | 0.1.0 | `sha256:f37daf7e940e374fa33def646ea225b65e27c842786e0cd9dcf1d7573ebe8306` | harmony |
| type-system | `type-system:doc-exp-mixed-serif` | 0.1.0 | `sha256:51c54f858bc1952a0caa3c3fe7fd4de8c2a05775c6af2bc68951ce7cde39a7b5` | harmony |
| surface | `surface:hairline-panel` | 0.1.0 | `sha256:2bb759bd1137023cd72c2366de162050bfd4ca94c2272ad51d9530d15fd03067` | harmony |
| background | `background:plain-canvas` | 0.1.0 | `sha256:404aa39674fcb5f3011157c761db7b57daeff6cf8af20ba3b9ca4c5b99a3b172` | harmony |
| motion | `motion:still` | 0.1.0 | `sha256:7c24559baa5bc18e02b2f7e0c7e505f6486da7814a454c1fb37efacf3a64c9f6` | harmony |
| media | `media:fine-editorial` | 0.1.0 | `sha256:7d20486c27edbcb9f000da4f5050d624fb410a38350b529c5560ee947f2b8a6b` | harmony |
| axis-value | `axis-value:mode.light` | 0.1.0 | `sha256:c63ab4973f4393dcf2b2a763dcb12cb9e16665af52d38eb766e8dde05c482ce3` | harmony:explicit |

조립이 끌어온 구성 재료(id만 기록, revision·digest 확인 못함 = TG-14): subtoken-set:standard, family:bold, purpose:table.business.

렌더 revision: responsive-9. contract 1.3.0, catalog 2.7.0, catalogDigest `f063371eaba04509a8ec812e625b177dbf4011a029acb8ac649826c9f3e07b65`.

**결정 기록**

- 시각 방향: 선택 조화 1순위(style-context:studio, palette:graphite-mono, type-system:doc-exp-mixed-serif). 대안: magazine/cool-gray-studio: 배경이 복숭아색이라 건축 톤과 어긋남 / gallery/alabaster-pure: 전체가 연보라 톤 / 같은 방향의 topbar 셸 + 대표 작업 없음: 덜 에디토리얼. 이유: 흑백과 세리프가 건축 스튜디오에 맞고 masthead가 에디토리얼 성격을 준다. 취향 판단이며 독립 검수 전이다.
- 셸과 대표 작업: 선택 structure.shell masthead, featured first. 대안: shell 미지정: 선택된 방향이 minimal 셸을 써서 내비 3개가 거부됨(NAV_COUNT). 이유: 내비 항목을 줄이는 대신 셸을 명시했다. 가짜 내비를 막으려고 목적지가 없는 '스튜디오' 항목은 뺐다.
- 사진: 선택 자리표시자만(ADR v2-0008). 대안: 사진 크레딧(촬영자) 표기 / 실제처럼 보이는 생성 이미지. 이유: 찍은 사진이 없으므로 크레딧을 쓰지 않고 '설계 ○○'를 성과 열에 넣었다. 대체 글(mediaAlt)은 입력했으나 works에는 렌더되지 않았다(TG-08).

**제작자 관찰(승인 아님)**

- 1440px: 가운데 마스트헤드와 큰 세리프 제목, 비대칭 대표 작업 격자, 얇은 선의 표, 어두운 마무리 띠로 읽는 순서가 분명함. 반면 히어로 오른쪽 일러스트(도형과 보라·금색 막대)는 건축과 무관하고 팔레트와 어긋나며, 작업 이미지 자리는 산·언덕 풍경이라 건축 작업으로 읽히지 않음. 마무리 띠의 회색 버튼은 대비가 낮아 보임.
- 768px: 히어로 일러스트가 오른쪽 위의 작은 덩어리로 줄어 어색함. 작업 격자는 1+2+2+1 구성이라 마지막 작업이 전폭으로 커짐. 문서가 4034px로 1440보다 길다.
- 390px: 히어로 도형이 작게 남음. 작업 격자와 표가 목록 행으로 정돈됨. 문서 3023px.

**브라우저 검증**(`browser-report.json`)

| 폭 | 문서 높이 | 가로 넘침 | 콘솔 오류 |
|---|---|---|---|
| 1440 | 2789px | 없음 | 0 |
| 768 | 4034px | 없음 | 0 |
| 390 | 3023px | 없음 | 0 |

axe 위반: 0건, 통과 규칙 45. Tab 12회 동안 서로 다른 초점 요소 9개. 수동 접근성·대비·확대·감소 모션 점검은 하지 않았다.

## 3. 비교한 대안(실제 조립·렌더)

| id | 과업 | 내용 | 방향 재료 | outputDigest |
|---|---|---|---|---|
| t02-alt0-insight | T02 | 조화 1순위 방향(insight/ocean-cool), 행 상세 없음 | style-context:insight | `c9ff9f05393d1056…` |
| t02-alt1-ledger-nodetail | T02 | 선택 방향(ledger)에서 행 상세만 뺀 구조 변형 | style-context:ledger | `2211a3f6888d7278…` |
| t02-alt2-wine | T02 | 조화 대안 2(wine/clay-earth) | style-context:wine | `3a4f24cf187c0ab9…` |
| t02-alt3-cafe | T02 | 조화 대안 3(cafe/cedar-woodland) | style-context:cafe | `dbb32acc40d7d335…` |
| t02-light-list | T02 | 라이트 질의, KPI 대신 위험 목록(list) 구성 | style-context:insight | `540f84dda80abd0c…` |
| t04-alt1-magazine | T04 | 조화 대안 1(magazine/cool-gray-studio) | style-context:magazine | `58f750fa870cce9f…` |
| t04-alt2-gallery | T04 | 조화 대안 2(gallery/alabaster-pure) | style-context:gallery | `d0c14afd786b3849…` |
| t04-topbar-nofeatured | T04 | 구조 변형: topbar 셸, 대표 작업 없이 균등 격자 | style-context:studio | `af64e3dd4d04f456…` |

대안의 HTML은 재생성 가능해 커밋하지 않았고 첫 화면 썸네일만 있다. wine·cafe 대안은 화면을 열람하지 않고 질의 분위기와 이름의 불일치로 제외했다.

## 4. 재생성

```sh
CORE_COMMIT=0aa6d31f4f1aae60f39ec3360644c3da6e25abd5 node scripts/flagship-candidates/generate.mjs --alternatives --verify
node scripts/flagship-candidates/capture.mjs   # 미리보기 이미지·브라우저 수치
```
Core main 2.1.0 `npm pack` 결과(sha256 `9356f2ebc9dc2837035d44cb6fd5cbb21cb90de65410aa7939306df82099b90f`)를 `vendor/core-compose/package`에 풀어 둔다(`--core`로 경로 지정). 같은 입력으로 두 번 조립해 outputDigest가 일치함을 확인했고, 탐색 때 별도 프로세스에서 낸 digest와도 같았다. npm pack의 tarball 바이트가 결정적인지는 확인하지 않았다.

## 5. 앱 반영과 검증

- `/explore` 위에 '검증 중'(승인 0, 후보 2) 섹션, `/explore/exhibits` 목록, `/explore/exhibits/<id>` 상세(미리보기 폭 전환, 전체 화면 캡처, 과업 흐름, 결정 기록, 대안, 재료 ref, custom 영역, 검증, 게이트, 툴킷 gap, 내보내기). 렌더·이미지·원본 JSON은 고정 산출물을 정적으로 서비스한다.
- 기존 테스트 11 통과 → 후보 데이터 테스트 4개 추가로 15 통과. typecheck 통과, `npm run build` 성공. 실제 브라우저(운영 빌드, 포트 3603)로 목록→상세→미리보기 폭 전환을 1440·390에서 점검: 콘솔 오류 0, 깨진 이미지 0, 가로 넘침 없음. 증거 이미지는 scratchpad `v2/explore-shots/`.
- 미완료: 기존 Playwright e2e(`apps/web/e2e`) 미실행, Studio 편집 범위 미확인, 외부 레퍼런스 3개 이상 비교(EV2 8.1) 미수집, 독립 사람 검수 없음, 정렬·검색 같은 상호작용 동작 없음.

## 6. 툴킷 gap (Core에 반환)

| id | 종류 | 내용 | 재현 입력 | 수용 기준 |
|---|---|---|---|---|
| TG-01 | layout | 표 필터 칩이 마지막 열 값 중 정렬 앞 4개만 만든다 | input.json(meridian) content.table 마지막 열 ccy가 USD·KRW·JPY·EUR·GBP·HKD → 칩은 전체 EUR GBP HKD JPY. 가장 큰 USD·KRW 누락(page-content.mjs 표 toolbar: sort().slice(0,4)) | 칩 값 목록을 입력으로 받거나 개수·정렬 규칙을 드러낸다 |
| TG-02 | interaction | 정렬·검색·필터가 정적 문서에서 동작하지 않는다 | meridian index.html에서 칩/정렬 화살표/검색을 눌러도 행이 변하지 않음(스크립트는 칩 aria-pressed만 바꿈) | 진보적 향상 스크립트 또는 동작 안 함을 화면에 표시 |
| TG-03 | layout | 768·390에서 표의 손익 열이 내부 가로 스크롤 뒤로 밀린다 | meridian 렌더를 768·390으로 열기: 수량 뒤 열이 첫 화면 밖 | 핵심 열(손익)을 좁은 폭에서도 보이게 하는 열 우선순위 입력 |
| TG-04 | interaction | 행 상세는 앵커 점프뿐이고 정렬과 함께 쓸 수 없으며 30개 상세가 문서를 길게 만든다 | meridian input.json content.table.rowDetails 사용 → 정렬 화살표 사라지고 문서 6898px(1440) | 선택한 한 행만 보이는 master-detail 또는 접이식 상세 |
| TG-05 | material | 표 열 8개 상한 | content.table.columns 9개 → P_PAGE_CONTENT 거부 | 상한 사유와 대안(열 묶기) 안내 또는 상향 |
| TG-06 | layout | 좁은 종목 셀에서 ★와 코드가 줄바꿈된다 | meridian 768·390 렌더의 첫 열 | 접두 표식을 줄바꿈 없이 붙이는 셀 규칙 |
| TG-07 | intent | 손익 부호를 색 의미로 구분하는 입력 경로를 확인하지 못함 | content.table.tones 키는 통과되지만 값 형식 문서를 찾지 못했고 시도하지 않음. 현재 렌더는 글자 부호만 | 음수·양수 셀 톤 입력과 대비 규칙 |
| TG-08 | material | portfolio works에서 mediaAlt·mediaCaption이 조용히 버려진다(경고 없음) | northline input.json works[].mediaAlt → index.html에 해당 문구 0건, check 경고 없음 | 렌더하거나 W_ITEM_KEY_UNUSED로 알린다 |
| TG-09 | assets | 작업 이미지 자리가 산·언덕 풍경 일러스트라 건축으로 읽히지 않는다 | northline 렌더의 갤러리 6칸(visual: photo, media:fine-editorial) | 건축·도면·입면 유형의 중립 자리 또는 주제 중립 자리 |
| TG-10 | material | 히어로 도형 일러스트가 팔레트와 어긋나고 좁은 폭에서 작은 조각이 된다 | northline 렌더 1440 오른쪽 히어로(보라·금색 막대), 768·390 | 히어로 장식 끄기 옵션 또는 팔레트 연동 |
| TG-11 | layout | portfolio-showcase에 footer 슬롯이 없는데 inputOptions는 content.footer를 안내한다 | northline content.footer 입력 → P_PAGE_SLOT(hero·works·cta만 받음) | 패턴별로 안내를 맞춘다 |
| TG-12 | material | 크레딧 전용 필드가 없다 | works 항목에 credits 키 없음. '성과' 열 이름으로 '설계 ○○'를 넣음 | 열 이름과 크레딧 필드 입력 |
| TG-13 | intent | 조화 선택이 minimal 셸을 고르면 내비 3개가 거부되는데 check가 shell 대안을 주지 않는다 | northline 입력에서 structure.shell을 빼고 nav 3개 → NAV_COUNT 거부(allowed 없음). 정적 내비의 가짜 목적지(관심목록·주문·리스크는 #main)도 단일 페이지라 막을 수 없음 | 거부 시 허용 shell 목록 제시 |
| TG-14 | deploy | 구성 재료(세부 토큰 세트·패밀리·목적)의 exact ref가 provenance에 없다 | provenance.json은 style-context 등 8개 pick만 revision·digest를 가짐. blueprint.materials의 subtoken-set, families, purposes는 id뿐 | S1–S6 추적용으로 구성 재료의 id·revision·digest 기록 |
| TG-15 | deploy | renderRevision이 blueprint에 항상 기록되지 않는다 | northline blueprint.materials.renderRevision=responsive-9, meridian에는 없음(기본값 사용 여부는 확인 못함) | provenance에 렌더 revision 기록 |
| TG-16 | deploy | 재료 ref별 정확한 상세 주소가 없다 | provenance.json의 picks[].ref(id·revision·digest)로 열 수 있는 Explore·재료 앱 주소가 없어 상세에서 ref 문자열과 digest만 보여 줌 | id@revision 단위 고정 링크 |
