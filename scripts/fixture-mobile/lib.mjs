// 390x844 첫 화면 견본 목록과 입력 digest. 모바일 중심 fixture 는 주 화면으로, 세로형 fixture 는 좁은 한 열의 실제 모습으로 쓴다. 생산 스크립트와 시험이 같은 정의를 쓴다.
import {curatedDesignRefs, extendedDesignRefs, catalogRows} from '../../apps/web/lib/api/preview-recipes.mjs';
import {formatDesignId} from '../../apps/web/features/explore/id.ts';
import {formOfTemplate} from '../../apps/web/features/explore/presentation.mjs';
import {createHash} from 'node:crypto';

export const VIEWPORT = Object.freeze({width: 390, height: 844});
/** team-chat 은 목록 카드가 이미 반응형 개정판을 쓰므로 견본도 같은 문서에서 찍는다(responsive-chat.server.ts). */
export const renderPathOf = id => id === 'team-chat' ? '/explore/team-chat/responsive/render' : `/explore/${id}/render`;

/** 390 견본을 두는 형태. 가로형·고밀도는 1280 견본이 원래 모습이라 두지 않는다(같은 작품을 두 번 싣지 않는다). */
export const NARROW_FORMS = Object.freeze(['mobile', 'portrait']);

function designIdsOf(forms) {
  const pageTypes = new Map(catalogRows('templates', ['id', 'pageType']).map(t => [t.id, t.pageType]));
  return [...curatedDesignRefs(), ...extendedDesignRefs()]
    .filter(({ref}) => forms.includes(formOfTemplate(ref.template, pageTypes.get(ref.template))))
    .map(({ref}) => formatDesignId(ref))
    .sort();
}
export const mobileDesignIds = () => designIdsOf(['mobile']);
export const portraitDesignIds = () => designIdsOf(['portrait']);
/** manifest 에 있어야 하는 전부(모바일 중심 + 세로형). */
export const narrowDesignIds = () => designIdsOf(NARROW_FORMS);
/** 견본이 어떤 문서에서 찍혔는지. 렌더 문서 바이트와 뷰포트가 같으면 견본도 같다. */
export const inputDigest = html => createHash('sha256').update(JSON.stringify(VIEWPORT)).update('\0').update(html).digest('hex');
