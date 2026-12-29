import {PREVIEW_NAMES, candidateIds, hasFile, readBytes} from '@/features/exhibits/exhibits.server';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => candidateIds().flatMap(id => PREVIEW_NAMES.map(name => ({id, name})));

// 실제 브라우저 렌더에서 캡처한 이미지(scripts/flagship-candidates/capture.mjs).
export async function GET(_req: Request, {params}: {params: Promise<{id: string; name: string}>}) {
  const {id, name} = await params;
  const file = `preview-${name}.jpg`;
  if (!(PREVIEW_NAMES as readonly string[]).includes(name) || !hasFile(id, file)) return new Response('없음', {status: 404});
  return new Response(readBytes(id, file), {headers: {'content-type': 'image/jpeg'}});
}
