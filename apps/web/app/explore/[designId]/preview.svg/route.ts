import {curatedDesigns, findDesign, renderDesign} from '@/features/explore/designs.server';
import {toPreviewSvg} from '@/lib/api/preview-svg.mjs';

export const dynamic = 'force-static';
export const dynamicParams = false;

// 사전 생성 미리보기가 없는 추가 테마 사례(extended)만 낸다. 빌드 때 한 번 컴파일해 정적 파일로 굳는다.
export function generateStaticParams() {
  return curatedDesigns().filter(d => d.extended).map(d => ({designId: d.id}));
}

export async function GET(_req: Request, {params}: {params: Promise<{designId: string}>}) {
  const design = findDesign((await params).designId);
  if (!design?.extended) return new Response('미리보기를 찾을 수 없습니다.', {status: 404, headers: {'content-type': 'text/plain; charset=utf-8'}});
  const svg = toPreviewSvg(renderDesign(design).html, {width: 1280, height: 800, title: `${design.label} (${design.themeName}) 미리보기`});
  return new Response(svg, {headers: {'content-type': 'image/svg+xml; charset=utf-8', 'cache-control': 'public, max-age=0, must-revalidate', 'x-content-type-options': 'nosniff'}});
}
