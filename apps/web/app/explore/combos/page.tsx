import {redirect} from 'next/navigation';
import {qaCombosHref} from '@/lib/owner-route.mjs';
import {ownerOrigins} from '@/lib/owner-links.server';
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
// 옛 정적 갤러리의 ../combos/ 링크가 오는 곳이다. QA 도메인이 설정돼 있으면 거기로, 아니면 공개 화면인 재료 비교로 보낸다.
// 내부 도구 이름이 공개 방문자에게 보이지 않도록 안내 화면을 두지 않는다.
export default async function LegacyCombos({searchParams}:Props){
 const target=qaCombosHref(await searchParams,ownerOrigins);
 redirect(target??'/explore/materials');
}
