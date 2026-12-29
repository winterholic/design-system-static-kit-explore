import {FILE_NAMES, candidateIds, hasFile, readBytes} from '@/features/exhibits/exhibits.server';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => candidateIds().flatMap(id => FILE_NAMES.map(name => ({id, name})));

// 재현·검증용 원본(입력, provenance, blueprint, compile manifest).
export async function GET(_req: Request, {params}: {params: Promise<{id: string; name: string}>}) {
  const {id, name} = await params;
  if (!(FILE_NAMES as readonly string[]).includes(name) || !hasFile(id, name)) return new Response('없음', {status: 404});
  return new Response(readBytes(id, name), {headers: {'content-type': 'application/json; charset=utf-8'}});
}
