# Flagship 후보 r4: Core a198bfa(ADR v2-0016·v2-0017) 적용 증거 (2026-12-30)

브랜치 `v2-sync-a198`. 두 후보 모두 상태 `visual-review` 유지(승인 flagship 0). 아래 "나아졌다"는 제작자의 렌더 관찰이며 승인 근거가 아니다. 이전: [r3](flagship-candidates-r3-2026-12-29.md). Core 증거: `core/docs/design/evidence/critique-r6-fixes-2026-12-30.md`, 독립 검수 `independent-critique-r6-2026-12-30.md`.

## 1. 입력과 재생성
- Core main `a198bfa`(테스트 630)를 `npm pack`해 `vendor/core.tgz` 교체(sha256 `fd560a6b…cff23d`). `MIGRATION-RECEIPT.json`·`artifact-inputs.json` coreSha256과 `package-lock.json` integrity 갱신. `verify-build-inputs`(prepared 362, additional 7)·`verify-dependency-lock` 통과.
- 기존 264개 전시 출력: 변화 없음. 근거는 `npm test`의 explore-owner 테스트(256 curated 전체를 컴파일해 htmlHash를 `site/` 메타와 대조)가 교체 전 17/17, 교체 후 17/17 통과한 것이다. 브라우저로 264개를 다시 훑지는 않았다(미완료).
- 재생성: `generate.mjs --alternatives --verify` 2회, 두 후보 digest 모두 일치. custom 영역 0, 산출 파일 후처리 없음.

| 후보 | 새 outputDigest | r3 |
|---|---|---|
| Meridian | `e9f8c1f9e8e2b49b9a935c70969116a04720c760207b3cee526adbc0bfcb8c56` | `c42729b7…` |
| Northline | `70687c5d33327be2ac9b28acc82255a37e7d200bf7d9c9581dad0fc3ab6f62de` | `44ebf7fc…` |

(Core만 바꾼 Northline 입력은 `fcca3f64…`, 보조 행동·마무리 띠 버튼 variant 입력을 더해 위 값이 됐다. Core만 바꾼 Meridian erp-workspace 입력은 `c42729b7…` 그대로: Core 변경이 기본 출력을 건드리지 않는다는 확인.)

## 2. Meridian: 위험 시각화 구성 결정
같은 가상 원자료에서 계산한 입력(통화별 노출 bars-h, 손익률 분포 histogram, 손실 상위 5 list, content.actions)을 `meridian.mjs`의 `risk` 옵션으로 만들었다. 값은 표 행과 같은 `positions()`에서 계산하고 손으로 쓴 값은 없다. 렌더는 실제 Chromium, 높이는 `document.scrollHeight`.

| 변형 | 1440 | 768 | 390 | axe 1440·390 |
|---|---|---|---|---|
| r3 구성: erp-workspace + KPI + 표 + 접기 (`t02-r3-erp-fold`) | 1741 | 3054 | 3726 | 0·0 |
| **dashboard-grid + 위험 시각화 + 접기 + responsive-10(채택)** | **2068** | **3596** | **7368** | **0·0** |
| 같은 구성, 접기 없음 (`t02-r4-dg-nofold`) | 2068 | 2559 | 6090 | 0·0 |

결정: dashboard-grid 구성. erp-workspace는 차트를 받지 않고 P_PAGE_SLOT 오류로 dashboard-grid를 안내한다(조용히 버리지 않음, Core 테스트).
- 얻은 것: 1440 첫 화면에서 통화 쏠림(KRW 25.1%·USD 23.9%), 손익률 분포, 손실 상위 5종목이 보인다(독립 검수 A-1의 첫 결함). `content.actions`를 주면 템플릿 기본 행동이 사라진다(아래 4).
- 잃은 것: (1) 1440 첫 화면 900px에서 표가 머리줄과 1행뿐이다(r3는 약 11행). (2) 문서가 길어진다: 1440 +327, 768 +542, 390 +3,642px(표 행이 카드가 되는 responsive-10, TG-19·TG-24). (3) 사이드바에 "Meridian" 글자 없이 M 로고만 있다. (4) 히스토그램 막대가 한 색이라 손실 구간이 색으로 갈리지 않는다(TG-25, 손실 상위 목록이 글로 보완).
- 숨긴 열 접근: 같다. 접기 30개가 390에서 보이고 1440에서는 숨김, 요약에 포커스 후 Enter로 열리며 이름·현재가·수량·평가금액·갱신 시각·통화가 이름표와 함께 나온다(관찰). 접기를 빼면 390에서 숨긴 열 6개가 display:none이라 닿을 길이가 없다(DOM 확인).
- axe: 위 표대로 후보 모두 위반 0.
- 선택은 "위험 터미널"의 목적이 위험을 보는 것이라는 판단이며 취향·관찰 판단이다. 사람 검수 전.

### 막대 축 범위
자동 축은 최댓값 25.1에 0~50을 잡아 막대가 칸의 절반만 쓴다(대안 `t02-r4-dg-autoaxis`로 보존). `axis:{min:0,max:30}`을 입력으로 주면 약 83%를 쓴다. 단, `axis.max`만 주면 값 라벨이 사라지므로 `labels:'values'`를 함께 줘야 한다(둘 다 직접 렌더로 확인). 입력으로 조절 가능하지만 기본값이 낭비인 점은 남아 TG-22(resolved-partial)로 기록했다.

## 3. Northline
- r10 `visual:'pattern'` 항목별 변주: 1440·768에서 6칸이 서로 다른 구도(지붕 얹은 집, 호 층판, 스카이라인, 가로 층판, 아치, 창 격자)로 보인다(이미지 직접 열람). 사진·도면은 아니다(TG-09 resolved-partial 유지). 768은 2+2+2. 관찰된 결함: "경사지 정면" 가로 층판의 오른쪽 끝이 칸 가장자리에 닿아 잘려 보인다.
- 히어로 버튼 모양: 보조 행동 기본이 ghost(밑줄 글자)라 주 버튼 알약과 달랐다. `secondaryAction.variant:'secondary'`로 같은 알약이 됨(1440·390 열람).
- 마무리 띠 CTA 대비: primary는 회색 채움+어두운 글자(계산 약 4.9:1). `cta.action.variant:'secondary'`로 어두운 채움+밝은 글자(약 13:1, 윤곽선)가 됐다. 대가: 주 행동 강조가 약해졌다. 반전 primary 변형은 없다(TG-23 open). 대비 수치는 computed style에서 직접 계산한 근사값이다(배경을 조상 요소에서 추정).
- 남은 것: 히어로 본문 회색 대비(수동 측정 안 함: 확인 못함), 도형 자리표시이며 사진 아님.

## 4. 기본 행동 누수(ADR v2-0016)
dashboard-grid·Meridian 입력 4종 비교(`content.actions` 유무 x responsive-9/10): 없으면 템플릿 기본 "일일 보고서 내보내기"가 머리에 나오고, 있으면 기본이 사라지고 "보고서 내보내기" 하나만 남는다. 이 입력에서는 r9에서도 같은 결과였다(r10 한정이 아님, 입력 한 가지로만 확인). "새 프로젝트"는 어느 경우에도 나오지 않았다. r3 erp-workspace 구성은 content.actions가 없어 "주문 추가·내보내기" 기본이 노출됐고 check는 W_ACTION_DEFAULT를 냈다.

## 5. 검증
- unit: 전 17/17 → 후 17/17(`npm test`). `tsc --noEmit` 통과. `apps/web/.next` 삭제 후 `npm run build` exit 0(형제 주소 환경변수를 loopback으로 지정).
- browser smoke: `scripts/explore-browser-smoke.mjs` 9/9 통과(포트 3671, 형제는 loopback stub).
- 후보 렌더(capture.mjs) 1440·768·390: 높이 Meridian 2068/3596/7368, Northline 2779/3003/2899. 가로 넘침 없음, 콘솔 오류 0, 깨진 이미지 0, axe 1440 위반 0·0(Meridian은 별도 측정으로 390도 0), Tab 정지 Meridian 11·Northline 9. 미리보기 이미지(desktop/mobile full·view, 대안 thumb)는 이 렌더에서 재생성했다.
- Explore 흐름(목록→후보 상세→미리보기 전환): 콘솔 0, 깨진 이미지 0, 4xx 없음(마지막 폭 출력만 확인, 앞 항목 출력은 놓쳤다: 확인 못함).
- 증거 이미지: scratchpad `v2/explore4-shots/`(cand 1440·768·390 full·view, n-gal-1440/768, nboth-*), 변형 `v2/var4/shots2/`. 직접 Read한 것: Meridian 1440 view, 768 view, 390 view(상단)와 390 full(축소), Northline 1440 view·갤러리·마무리 띠, 768 갤러리, 390 view.
- 미완료: 사람 검수, 스크린리더, 수동 대비·확대, 264개 전시 브라우저 전수, `explore-http-smoke`(coreSha256 고정값 낡음, 고치지 않음), `apps/web/e2e/*.spec.mjs`(설정 없음), Node 26에서 실행(engines 22.x).

## 6. gap 상태
- 새로: TG-22(막대 자동 축, resolved-partial), TG-23(반전 primary 없음, open), TG-24(dashboard-grid 첫 화면·390 길이, open), TG-25(히스토그램 손실 구간 색, open).
- 갱신: TG-09(r10 구도 변주), TG-19(Meridian 390 7,368px).
- 그 밖은 r3와 같음(TG-02, 04, 12, 16 등).
