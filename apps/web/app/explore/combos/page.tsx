import {redirect} from 'next/navigation';
import {PageShell} from '@/shell/PageShell';
import {qaCombosHref} from '@/lib/owner-route.mjs';
import {ownerOrigins} from '@/lib/owner-links.server';
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
export default async function LegacyCombos({searchParams}:Props){
 const target=qaCombosHref(await searchParams,ownerOrigins);
 if(target)redirect(target);
 return <PageShell eyebrow="QA" title="조합 탐색 연결 미설정" lead="내부 QA 작업 공간의 연결이 아직 설정되지 않았습니다."><p role="status" data-handoff-unavailable>연결할 작업 공간이 확인된 후 다시 이용해 주세요.</p></PageShell>;
}
