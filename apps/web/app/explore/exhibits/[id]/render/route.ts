import {candidate, candidateIds, readBytes} from '@/features/exhibits/exhibits.server';

export const dynamic = 'force-static';
export const generateStaticParams = () => candidateIds().map(id => ({id}));

// Core compose 가 만든 index.html 그대로(재컴파일 없음).
export async function GET(_req: Request, {params}: {params: Promise<{id: string}>}) {
  const {id} = await params;
  if (!candidate(id)) return new Response('전시를 찾을 수 없습니다.', {status: 404, headers: {'content-type': 'text/plain; charset=utf-8'}});
  return new Response(readBytes(id, 'index.html'), {headers: {'content-type': 'text/html; charset=utf-8'}});
}
