# Flagship 후보 r2: Core W30 옵션 적용 증거 (2026-12-29)

브랜치 `v2-flagship-r2`. 상태는 두 후보 모두 `visual-review` 유지(승인 flagship 0). 아래 "나아졌다"는 제작자의 렌더 관찰이며 승인 근거가 아니다. 이전 증거: [flagship-candidates-2026-12-29.md](flagship-candidates-2026-12-29.md). Core ADR v2-0013, 증거 `core/docs/composition-v2/evidence/flagship-gaps-2026-12-29.md`.

## 1. 입력과 재생성
- Core main `7dff7ed`(테스트 602)를 `npm pack`한 tarball을 `vendor/core.tgz`로 교체(sha256 `f9c735e0…063a`), `MIGRATION-RECEIPT.json`·`artifact-inputs.json`의 coreSha256과 `package-lock.json` integrity 갱신. `verify-build-inputs`·`verify-dependency-lock` 통과. 앱의 Core 의존이 2.0.0에서 main 2.1.0 계열로 바뀐 것이므로 기존 264개 전시 영향은 unit 15/15와 빌드 성공으로만 확인했다(브라우저 전수 점검은 하지 않음, 미완료).
- 기준선: Core main + 이전 입력을 그대로 조립하면 Meridian digest `0f6fd95d…` 동일(불변). Northline은 `mediaCaption`의 "사진 자리 · "가 이제 렌더되어 META_COPY로 quality fail(0). 접두 제거가 필요했다.
- 재생성: `node scripts/flagship-candidates/generate.mjs --alternatives --verify`(기본 Core는 설치된 vendor tarball). 두 번 조립해 일치.

| 후보 | 새 outputDigest | 이전 |
|---|---|---|
| Meridian | `bbe92e6633ef9d6cd81ac907aeb3a4145619d5e7f6cd85bb7853f6226c0f4766` | `0f6fd95d…` |
| Northline | `2c8612e2f92606fd3c495f41c415a211cadf1e846981acdf0870748e7deed2f8` | `b649fcba…` |

두 값은 Core 증거의 재조립 digest(`bbe92e66…`)·Northline 변형과 앞자리가 같다. custom 영역 0, 산출 파일 후처리 없음.

## 2. 옵션별 전후(실제 렌더, 높이 1440/768/390, Meridian 기준)
렌더와 하네스는 scratchpad `v2/var/`(옵션 단독 변형 m0~m16, n0~n8)에 있다.

| 옵션 | 결과(관찰) | 판단 |
|---|---|---|
| 손익 열 `signTone` (TG-07) | 높이 불변. 손실 붉은 톤·이익 초록 톤, 부호 글자 유지 | 채택 |
| `filters:{by:'frequency'}` (TG-01) | 칩 전체·USD·KRW·GBP·EUR, W_TABLE_FILTER_TRUNCATED 경고 해소 | 채택 |
| `keepMarks` (TG-06) | ★와 코드 한 줄 | 채택 |
| `priorityColumns:['pl']` (TG-03) | 13779→12867(390), 12160→10720(768). 종목+손익만 보임 | 채택(숨긴 열은 행 상세로만 닿음) |
| `renderRevision:responsive-10` | 768 10720→8469, 단 390 12867→15478, 행이 3줄 카드, 상단 내비가 아이콘만 | Meridian 기각(TG-19). r10만 단독은 390 23038 |
| `paging:'first'` | 390 8942, 22행 숨김 | 기각(데이터 손실) |
| rowDetails 제거 | 390 2622 / 768 1930 / 1440 1741 | 대안 렌더로 기록, 숨긴 열 값 접근 불가(TG-20) |
| rowDetails 일부 | Core가 rows와 같은 길이 요구, 거부 | 불가 |

Northline: 캡션 접두 제거 quality fail→pass, `visual:'pattern'` 풍경→중립 도형(건축으로 읽히진 않음), `hero.decoration:'none'` 중앙 정렬 히어로·보라 금색 막대 제거(2789→2779, 3023→2881, 4034→3884), footer 입력 허용, `renderRevision:responsive-10`은 높이·화면 차이 관찰 안 됨(채택, 기록용). topbar 셸은 띠가 없고 2653px이나 masthead 성격 상실로 기각.

## 3. 높이 전후와 남은 문제
| 후보 | 1440 | 768 | 390 | 이전 390 |
|---|---|---|---|---|
| Meridian | 6898 | 10720 | 12867 | 13779 |
| Northline | 2779 | 3884 | 2899 | 3023 |

Meridian 390은 여전히 12,867px(30행 rowDetails가 원인, TG-04). 툴킷 범위 안의 대안 중 낮추는 방법은 rowDetails 제거뿐이고 데이터 접근을 잃는다. Northline 상단 "정적 데모 · Static Kit" 띠는 Core `src/render/shell.mjs:36`에 문구가 고정돼 끄는 입력이 없다(TG-18). 768 갤러리 1+2+2+1은 그대로(TG-21).

## 4. gap 상태(`toolkit-gaps.json`)
해결: TG-01, 06, 07, 08, 11, 13, 14, 15. 부분: TG-03, 09, 10. 열림·보류: TG-02, 04, 12, 16(앱 쪽 ref 링크 미구현). 계약 유지: TG-05. 신규: TG-17 heading-order(h4 행 상세), TG-18 데모 띠, TG-19 renderRevision 미지정/상향 시 390 악화, TG-20 숨긴 열 접근 경로, TG-21 갤러리 마지막 전폭.

## 5. 검증
- unit: 전 15 → 후 17 통과(`npm test`, gap 상태·composed ref 테스트 2건 추가). typecheck 통과. `npm run build`(`.next` 삭제 후) 성공, `verify:inputs` 통과.
- 브라우저(운영 빌드, 포트 3611): 목록→상세→미리보기(모바일 전환) 1440·390 콘솔 오류 0, 깨진 이미지 0, 가로 넘침 없음, 4xx 응답 없음. 두 후보 상세 모두 열림.
- 후보 렌더 1440·768·390: 가로 넘침 없음, 콘솔 오류 0. axe: Meridian heading-order(moderate) 1곳(이전과 같음, TG-17), Northline 0건. 수동 접근성·대비 점검은 하지 않았다. signTone 대비 8.5~11:1은 Core 측정 인용이며 재측정하지 않았다.
- 증거 이미지: scratchpad `v2/explore2-shots/`(cand, flow). 미리보기 이미지는 capture.mjs로 실제 렌더에서 재생성.
- 미완료: 기존 Playwright e2e 미실행, 사람 검수 없음, 768 Meridian 표의 숨긴 열 사용성 미평가, Node 26에서 실행(engines는 22.x).
