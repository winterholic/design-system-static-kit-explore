import {PREVIEW_ROUTE_NAMES, candidateIds, hasFile, readBytes} from '@/features/exhibits/exhibits.server';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => candidateIds().flatMap(id => PREVIEW_ROUTE_NAMES.map(name => ({id, name})));

// 실제 브라우저 렌더에서 캡처한 이미지(scripts/flagship-candidates/capture.mjs).
export async function GET(_req: Request, {params}: {params: Promise<{id: string; name: string}>}) {
  const {id, name} = await params;
  const webp = name.endsWith('.webp');
  const file = webp ? `preview-${name}` : `preview-${name}.jpg`;
  if (!(PREVIEW_ROUTE_NAMES as readonly string[]).includes(name) || !hasFile(id, file)) return new Response('없음', {status: 404});
  // 이름이 내용 digest 가 아니라서 immutable 은 쓰지 않는다. 브라우저는 1시간 재사용하고 그 뒤 재검증한다.
  return new Response(readBytes(id, file), {headers: {'content-type': webp ? 'image/webp' : 'image/jpeg', 'cache-control': 'public, max-age=3600, s-maxage=31536000'}});
}
