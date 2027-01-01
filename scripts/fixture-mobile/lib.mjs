// 모바일 중심 fixture 의 390x844 견본 목록과 입력 digest. 생산 스크립트와 시험이 같은 정의를 쓴다.
import {curatedDesignRefs, extendedDesignRefs, catalogRows} from '../../apps/web/lib/api/preview-recipes.mjs';
import {formatDesignId} from '../../apps/web/features/explore/id.ts';
import {formOfTemplate} from '../../apps/web/features/explore/presentation.mjs';
import {createHash} from 'node:crypto';

export const VIEWPORT = Object.freeze({width: 390, height: 844});
/** team-chat 은 목록 카드가 이미 반응형 개정판을 쓰므로 견본도 같은 문서에서 찍는다(responsive-chat.server.ts). */
export const renderPathOf = id => id === 'team-chat' ? '/explore/team-chat/responsive/render' : `/explore/${id}/render`;

export function mobileDesignIds() {
  const pageTypes = new Map(catalogRows('templates', ['id', 'pageType']).map(t => [t.id, t.pageType]));
  return [...curatedDesignRefs(), ...extendedDesignRefs()]
    .filter(({ref}) => formOfTemplate(ref.template, pageTypes.get(ref.template)) === 'mobile')
    .map(({ref}) => formatDesignId(ref))
    .sort();
}
/** 견본이 어떤 문서에서 찍혔는지. 렌더 문서 바이트와 뷰포트가 같으면 견본도 같다. */
export const inputDigest = html => createHash('sha256').update(JSON.stringify(VIEWPORT)).update('\0').update(html).digest('hex');
