# Flagship 후보 r3: Core ADR v2-0014 옵션 적용 증거 (2026-12-29)

브랜치 `v2-flagship-r3`. 상태는 두 후보 모두 `visual-review` 유지(승인 flagship 0). 아래 "나아졌다"는 제작자의 렌더 관찰이며 승인 근거가 아니다. 이전 증거: [r2](flagship-candidates-r2-2026-12-29.md). Core ADR v2-0014, 증거 `core/docs/composition-v2/evidence/flagship-gaps-r2-2026-12-29.md`.

## 1. 입력과 재생성
- Core main `54d1a6a`(테스트 607)를 `npm pack`해 `vendor/core.tgz`로 교체(sha256 `aa99227b…7f3d`). `MIGRATION-RECEIPT.json`·`artifact-inputs.json`의 coreSha256과 `package-lock.json` integrity 갱신. `verify-build-inputs`(prepared 362, additional 7)와 `verify-dependency-lock` 통과.
- 재생성: `node scripts/flagship-candidates/generate.mjs --alternatives --verify`를 두 번 실행, 두 번 모두 두 후보 digest 일치. 재료 선택(picks)·구성 재료 ref는 이전과 같고(provenance diff에서 입력 옵션 외 변화 없음) custom 영역 0, 산출 파일 후처리 없음.

| 후보 | 새 outputDigest | 이전(r2) |
|---|---|---|
| Meridian | `c42729b77c83ddc9c4617ab0f57b3f69a9ed14645a1d21a3e0bdaeb2792b4478` | `bbe92e66…` |
| Northline | `44ebf7fc27c3f2ef0586cd320336b4ddba1fc5493fac2a3b67729a737ade9917` | `2c8612e2…` |

## 2. Meridian: 행 상세 대체 여부 비교(실제 렌더 높이, axe 1440·390)
변형은 scratchpad `v2/var3/`에서 같은 입력에 옵션만 바꿔 조립했다.

| 변형 | 1440 | 768 | 390 | axe |
|---|---|---|---|---|
| A r2 최종(행 상세 30개) | 6898 | 10720 | 12867 | heading-order 1 |
| D 행 상세 + rowDetailsLevel:2 | 6831 | 10653 | 12800 | 0 |
| C 접기 + 행 상세 + level 2 | 6831 | 11777 | 13904 | 0 |
| E 행 상세 없음, 접기 없음 | 1741 | 1930 | 2622 | 0 (숨긴 열 접근 불가) |
| **B 접기만(채택)** | **1741** | **3054** | **3726** | **0** |
| F 접기 + responsive-10 | 1741 | 2983 | 6577 | 0 |

결정: B. 이유는 390 12,867→3,726px, 1440 6,898→1,741px이면서 숨긴 열 6개가 행마다 "나머지 열"로 닿고 axe 위반이 0이다(행 상세가 없어 h4 구역이 사라짐, rowDetailsLevel은 쓰지 않음).
- 접근: 390에서 details 30개 보임, 1440에서는 숨김. 요약에 포커스 후 Enter로 열림(관찰), 열면 이름·현재가·수량·평가금액(₩)·갱신 시각·통화가 이름표와 함께 나옴.
- 화면 손실(1440): 행 상세 문장이 맡던 행별 평균단가·평가손익(₩)이 사라졌다. 표 열 상한 8(TG-05)이라 열로 올리는 시도(10열)는 Core가 거부했다(P_PAGE_CONTENT). 합계 평가손익은 KPI에 남는다.
- 비용: 행마다 접기 한 줄(E보다 390이 1,104px 길다). 접기 상태는 새로고침하면 닫힌다.
- r10과 함께(F)는 390이 6,577px로 최종보다 길고 카드 행이 된다. 대안 렌더 `t02-r2-r10`으로 보존, 기각.
- 변경 전 r2 최종은 대안 `t02-r2-rowdetails`로 보존했다.

## 3. dateline과 갤러리
- Northline `content.dateline:'오슬로 · 서울 · 건축 스튜디오'`: 맨 위 띠가 바뀌고 산출물의 "정적 데모" 문자열 0건(두 후보 모두). Meridian은 `dateline:false`(사이드바 셸이라 띠는 원래 없음, 문구가 새지 않게 명시).
- Northline r10 갤러리 768: 6개가 2+2+2로 정렬됨(관찰, 이전 1+2+2+1). 768 문서 3,884→3,003px.

## 4. 후보 높이
| 후보 | 1440 | 768 | 390 | r2 390 |
|---|---|---|---|---|
| Meridian | 1741 | 3054 | 3726 | 12867 |
| Northline | 2779 | 3003 | 2899 | 2899 |

## 5. 검증
- unit: 전 17 → 후 17 통과(`npm test`). typecheck 통과. `apps/web/.next` 삭제 후 `npm run build` 성공(exit 0).
- 후보 파일 렌더 1440·768·390(`capture.mjs`): 가로 넘침 없음, 콘솔 오류 0, 깨진 이미지 0. axe 1440·390 모두 두 후보 위반 0. 미리보기 이미지는 이 렌더에서 재생성했다(`desktop/mobile full/view`, 대안 thumb 포함).
- 운영 빌드(포트 3617, 형제 앱 주소 환경변수 지정 빌드): 목록→상세→미리보기 모바일 전환 1440·390, 콘솔 오류 0, 4xx 0, 깨진 이미지 0, 가로 넘침 없음. 두 후보 상세 모두 열림.
- 기존 검증 스크립트: `scripts/explore-browser-smoke.mjs` 9/9 통과(Chrome for Testing, 형제 앱은 loopback stub; 형제 주소 환경변수 없이 빌드하면 Studio 링크가 비활성이라 2번째 항목이 실패했다). `scripts/explore-http-smoke.mjs`는 실패: 스크립트가 coreSha256 `e895e00d…`를 고정값으로 기대해 새 tarball과 어긋남(r2부터 이어진 낡은 고정값, 이번에도 고치지 않음). `apps/web/e2e/*.spec.mjs`는 Playwright 설정 파일이 없어 실행하지 못했다(미완료: 설정 없음, 영수증상 legacy).
- 증거 이미지: scratchpad `v2/explore3-shots/`(cand, flow, fold-open-390.png), 변형 `v2/var3/shots/`. 이 문서의 Read 관찰: Northline 768 2+2+2, Meridian 1440 표 8열·390 접기 줄.
- 미완료: 사람 검수, 실제 스크린리더 점검, 수동 대비·리플로·확대 점검, 264개 전시의 브라우저 전수 점검, Node 26에서 실행(engines 22.x), explore-http-smoke 고정값 갱신.

## 6. gap 상태(`toolkit-gaps.json`)
이번에 해결: TG-17(행 상세 제거로 해소), TG-18(dateline), TG-20(접기), TG-21(갤러리). 남은 것: TG-02(정적 문서의 정렬·검색 불가), TG-04(master-detail 없음, 행 상세 문장 값 손실 기록), TG-12(크레딧 필드), TG-16(재료 ref 상세 주소), TG-19(r10 카드 행 높이 입력 없음), TG-09·10 부분, TG-03 부분, TG-05 계약 유지.
