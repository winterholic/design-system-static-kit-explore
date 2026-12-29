import {candidate, candidateIds, hasFile, readBytes} from '@/features/exhibits/exhibits.server';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => candidateIds().flatMap(id => (candidate(id)?.alts ?? []).map(a => ({id, alt: a.id})));

// 비교에 쓴 대안의 첫 화면 캡처.
export async function GET(_req: Request, {params}: {params: Promise<{id: string; alt: string}>}) {
  const {id, alt} = await params;
  const known = candidate(id)?.alts.some(a => a.id === alt);
  if (!known || !hasFile('alternatives', alt, 'thumb.jpg')) return new Response('없음', {status: 404});
  return new Response(readBytes('alternatives', alt, 'thumb.jpg'), {headers: {'content-type': 'image/jpeg'}});
}
