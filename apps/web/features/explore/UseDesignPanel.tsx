'use client';

import {useEffect, useState} from 'react';
import {CodeBlock} from '@/ui';
import {CopyJson} from './CopyJson';
import styles from './detail.module.css';

export type UseDesign = {
  id: string; label: string; template: string; themeId: string; themeName: string; variant?: string;
  paletteId: string; paletteName: string; mode: string; developerOrigin: string;
};

const PRODUCTION_EXPLORE = 'https://design-system-static-kit-explore.vercel.app';

// 주소는 지금 열어 둔 사이트 기준이다. 첫 렌더는 운영 주소로 그리고, 마운트 뒤에 실제 출처로 바꾼다(정적 페이지를 유지하려고 서버에서 출처를 읽지 않는다).
export function UseDesignPanel({design}: {design: UseDesign}) {
  const [origin, setOrigin] = useState(PRODUCTION_EXPLORE);
  useEffect(() => { setOrigin(window.location.origin); }, []);
  const blueprint = `${origin}/explore/${design.id}/blueprint.json`;
  const dev = design.developerOrigin;

  const prompt = `Static Kit MCP 서버(${dev}/api/mcp)로 "${design.label}" 화면을 만들어 주세요.
- 템플릿: ${design.template}
- 테마: ${design.themeId}${design.variant ? ` (변형 ${design.variant})` : ''}
- 팔레트: ${design.paletteId}
- 모드: ${design.mode}

시작점은 ${blueprint} 의 Blueprint 입니다. validate_blueprint 로 검증하고 compile_design 으로 컴파일하세요.
카탈로그에 없는 값은 쓰지 말고, 검증 오류는 hint 와 fix 를 읽어 해당 path 만 고치세요.`;

  const cli = `curl -s ${blueprint} -o blueprint.json
npm run kit -- validate blueprint.json
npm run kit -- build blueprint.json --out ./my-site
npm run kit -- check ./my-site`;

  const rest = `curl -s ${blueprint} -o blueprint.json
jq '{blueprint: .}' blueprint.json | curl -s -X POST '${dev}/api/v1/validate' \\
  -H 'content-type: application/json' --data-binary @-
jq '{blueprint: ., include: ["html","manifest"], html: "full"}' blueprint.json | curl -s -X POST '${dev}/api/v1/compile' \\
  -H 'content-type: application/json' --data-binary @-`;

  return (
    <section className={styles.usePanel} aria-labelledby="use-design" data-testid="use-design-panel">
      <h2 className="section-title" id="use-design">이 디자인 쓰기</h2>
      <p className={styles.useLead}>복사해서 에이전트나 터미널에 붙여 넣으면 같은 구성을 그대로 만들 수 있습니다. CLI는 Core 저장소 루트에서 실행합니다.</p>
      <CodeBlock caption="AI 에이전트에게 (MCP)" code={prompt} wrap />
      <CodeBlock caption="CLI" code={cli} />
      <CodeBlock caption="REST API (jq 필요)" code={rest} />
      <CopyJson src={`/explore/${design.id}/blueprint.json`} label="Blueprint JSON" />
    </section>
  );
}
