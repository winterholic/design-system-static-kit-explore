import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import manifest from '../../../../exhibits/fixture-mobile/manifest.json';

// 모바일 중심·세로형 fixture 의 390x844 첫 화면 견본(scripts/fixture-mobile/produce.mjs 가 실제 브라우저로 찍어 커밋한 webp).
// 목록은 이 정적 파일을 <img> 로만 쓴다. 목록에 iframe 이나 요청 시점 렌더를 붙이지 않는다.
const items = manifest.items as Record<string, {inputDigest: string; bytes: number}>;
export const VIEWPORT = manifest.viewport as {width: number; height: number};
export const mobileViewIds = (): string[] => Object.keys(items);
export const hasMobileView = (id: string): boolean => id in items;
export const mobileViewSrc = (id: string): string | null => hasMobileView(id) ? `/explore/${id}/mobile-view.webp` : null;
export const readMobileView = (id: string): Buffer | null => hasMobileView(id) ? fs.readFileSync(path.resolve(process.cwd(), '../../exhibits/fixture-mobile', `${id}.webp`)) : null;
