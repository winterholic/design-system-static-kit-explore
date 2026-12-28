# Static Kit Explore

완성된 디자인을 둘러보고 고르는 앱

Explore는 Core가 컴파일한 완성 디자인을 페이지 유형, 스타일, 조립 사례로 둘러보는 갤러리입니다. 마음에 드는 화면은 어떻게 조립됐는지(팔레트, 테마, 구조)를 확인하고 Studio에서 이어서 고칠 수 있습니다.

**사이트:** <https://design-system-static-kit-explore.vercel.app>

![Static Kit Explore 화면](docs/screenshots/explore-1440.png)

## 안에 있는 것

- 완성 디자인 256개, 페이지 유형 16개, 테마 54개, 전문 도메인 40개(Core 2.0.0 기준).
- 검색, 페이지 유형, 스타일, 테마 필터와 정렬. 상세에서 Blueprint JSON 복사와 렌더 확인.
- 라우트: `/explore`, `/explore/<id>`, `/explore/<id>/blueprint.json`, `/explore/materials`, `/combos`(`/explore/combos`로 이어지는 옛 주소 호환).

이 앱은 [Core](https://github.com/winterholic/design-system-static-kit-core)의 공개 진입점(`@winterholic/design-system-static-kit/service`, `/edit`)만 사용합니다. 컴파일, 검증, 조립 로직을 앱 안에 다시 구현하지 않습니다.

## 관련 저장소

| 저장소 | 역할 | 사이트 |
|---|---|---|
| [core](https://github.com/winterholic/design-system-static-kit-core) | 컴파일러, 검증기, 카탈로그. 모든 앱이 쓰는 공용 엔진 | 없음 |
| [hub](https://github.com/winterholic/design-system-static-kit-hub) | 정문. 앱 소개, 시작 경로, AI로 쓰는 법 | [열기](https://design-system-static-kit-hub.vercel.app) |
| [color](https://github.com/winterholic/design-system-static-kit-color) | 색상 팔레트 탐색과 색 토큰 | [열기](https://design-system-static-kit-color.vercel.app) |
| [typography](https://github.com/winterholic/design-system-static-kit-typography) | 서체 시스템과 역할별 견본 | [열기](https://design-system-static-kit-typography.vercel.app) |
| [foundations](https://github.com/winterholic/design-system-static-kit-foundations) | 간격, 모서리, 깊이, 움직임, 아이콘 같은 기초 재료 | [열기](https://design-system-static-kit-foundation.vercel.app) |
| [components](https://github.com/winterholic/design-system-static-kit-components) | 컴포넌트 카탈로그와 시각 패밀리 | [열기](https://design-system-static-kit-components.vercel.app) |
| [data-viz](https://github.com/winterholic/design-system-static-kit-data-viz) | 차트 프리셋과 차트 데이터 작업대 | [열기](https://design-system-static-kit-data-viz.vercel.app) |
| [layout](https://github.com/winterholic/design-system-static-kit-layout) | 레이아웃 재료와 페이지 조립 | [열기](https://design-system-static-kit-layout.vercel.app) |
| [studio](https://github.com/winterholic/design-system-static-kit-studio) | 재료를 조립하고 Blueprint를 검증·내보내는 작업대 | [열기](https://design-system-static-kit-studio.vercel.app) |
| **explore** (이 저장소) | 완성된 디자인 탐색 | [열기](https://design-system-static-kit-explore.vercel.app) |
| [developer](https://github.com/winterholic/design-system-static-kit-developer) | REST API, MCP 서버, CLI와 규약 문서 | [열기](https://design-system-static-kit-developer.vercel.app) |
| qa (비공개) | 조합 검증과 진단 도구. 비공개, 로컬 전용 | [열기](https://design-system-static-kit-qa.vercel.app) |

처음이라면 [Hub](https://design-system-static-kit-hub.vercel.app)에서 시작하세요.

## 로컬 개발

Node 22.x가 필요합니다. **이 저장소만 clone해서는 빌드되지 않습니다.** 빌드에 필요한 두 입력이 Git에 포함되어 있지 않기 때문입니다.

| 입력 | 내용 | 확인 방법 |
|---|---|---|
| `vendor/core.tgz` | Core 2.0.0을 `npm pack`한 tarball | `MIGRATION-RECEIPT.json`의 `coreSha256` |
| `site/` | 미리 생성한 미리보기와 카탈로그 산출물 | `ARTIFACT-REQUIREMENTS.json`의 파일별 크기와 SHA-256 |

Core는 아직 npm에 게시되지 않았고, `site/`를 만드는 생성기도 공개 저장소에 없습니다. 이 점이 외부 기여자에게 가장 큰 제약이며, 해결 방법(Core 게시, 입력 재생성 도구 공개)은 아직 정해지지 않았습니다.

메인테이너가 입력을 붙이는 순서는 다음과 같습니다.

1. [Core 저장소](https://github.com/winterholic/design-system-static-kit-core)를 2.0.0 커밋으로 checkout하고 `npm pack`을 실행해 나온 tarball을 `vendor/core.tgz`로 복사합니다. 같은 바이트가 나오는지 `shasum -a 256`으로 확인합니다.
2. 비공개로 보관한 입력 묶음(`build-inputs.tar.gz`)을 저장소 루트에 풉니다. `site/`만 생기며 Git에는 올라가지 않습니다(`.gitignore`).
3. 아래 명령을 실행합니다.

```sh
npm run verify:inputs
node scripts/verify-dependency-lock.mjs
npm ci
npm test
npm --workspace apps/web run typecheck
npm run build
npm run start
```

`npm run verify:inputs`는 두 입력이 기대한 바이트와 같은지 먼저 검사하고, 다르면 첫 불일치 파일을 알려 주며 멈춥니다.

HTTP와 브라우저 스모크는 `scripts/explore-http-smoke.mjs`, `scripts/explore-browser-smoke.mjs`입니다. `scripts/explore-loopback-siblings.mjs`는 형제 앱 링크를 로컬에서 검증할 때 씁니다.

다른 앱으로 이동하는 링크는 빌드와 실행 환경의 `STATIC_KIT_<APP>_ORIGIN` 변수(예: `STATIC_KIT_STUDIO_ORIGIN`)로 켭니다. 값은 HTTPS origin이어야 하고(로컬 테스트에서는 loopback HTTP), 설정하지 않으면 그 링크는 비활성으로 표시됩니다.

## 기여

[CONTRIBUTING.md](CONTRIBUTING.md)를 먼저 읽어 주세요. 이 프로젝트는 카탈로그 밖의 값을 허용하지 않는 것(anti-slop)과 모든 재료를 Core 카탈로그에 두는 것(catalog-only)을 원칙으로 합니다.

## 라이선스

[MIT License](LICENSE)입니다.

## Exhibition V2 (설계 정본)
[Exhibition V2 — 실제 사용 가치의 증거](docs/EXHIBITION-V2.md) · [Composition System V2](https://github.com/winterholic/design-system-static-kit-core/blob/main/docs/COMPOSITION-SYSTEM-V2.md). Technical fixture / Design study / Flagship을 분리하고 실제 전체 화면, 과업, provenance, export/replay, 독립 시각 검수를 기준으로 큐레이션한다. 위 기존 수량은 README에 명시된 기존 Core 기준이며 신규 전시 승인 수가 아니다. 현재 설계만 반영, 운영 변경 없음.
