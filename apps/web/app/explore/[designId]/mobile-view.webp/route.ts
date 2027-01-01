import {mobileViewIds, readMobileView} from '@/features/explore/fixture-mobile.server';

export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => mobileViewIds().map(designId => ({designId}));

// 모바일 중심 fixture 의 390px 첫 화면 정적 견본. 이름이 내용 digest 가 아니라서 immutable 은 쓰지 않는다.
export async function GET(_req: Request, {params}: {params: Promise<{designId: string}>}) {
  const bytes = readMobileView((await params).designId);
  if (!bytes) return new Response('없음', {status: 404, headers: {'content-type': 'text/plain; charset=utf-8'}});
  return new Response(new Uint8Array(bytes), {headers: {'content-type': 'image/webp', 'cache-control': 'public, max-age=3600, s-maxage=31536000'}});
}
