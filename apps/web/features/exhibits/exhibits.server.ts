import 'server-only';
import fs from 'node:fs';
import path from 'node:path';
import type {FormId} from '@/features/explore/presentation.mjs';

// Flagship 후보 전시. 데이터는 저장소 루트 exhibits/flagship-candidates 의 고정 산출물(scripts/flagship-candidates 가 Core compose 로 생성)이며 요청 시점에 컴파일하지 않는다.
const ROOT = path.resolve(process.cwd(), '../../exhibits/flagship-candidates');

export const STATUS_LABEL: {[k: string]: string} = {
  proposed: '제안', building: '제작 중', 'technical-pass': '기술 통과', 'visual-review': '사람 검수 대기', 'needs-revision': '수정 필요', approved: '승인', published: '공개', archived: '보관', withheld: '보류',
};
export const PREVIEW_NAMES = ['desktop-full', 'desktop-view', 'mobile-full', 'mobile-view'] as const;
// 같은 캡처를 다시 인코딩한 webp(scripts/flagship-candidates/derive-previews.mjs). 목록·상세는 이쪽을 쓰고 jpg 는 기존 주소·내려받기용으로 둔다.
export const WEBP_NAMES = ['desktop-view.webp', 'desktop-view-720.webp', 'desktop-full.webp', 'mobile-view.webp', 'mobile-full.webp'] as const;
export const PREVIEW_ROUTE_NAMES = [...PREVIEW_NAMES, ...WEBP_NAMES] as const;
export const FILE_NAMES = ['provenance.json', 'input.json', 'blueprint.json', 'compile-manifest.json'] as const;

type Gate = {state: string; note: string};
export type Ref = {id: string; revision: string; digest: string};
export type Pick = {kind: string; ref: Ref; how: string; reasons: string[]};
export type ZoomRegion = {id: string; label: string; x: number; y: number; note: string};
export type Presentation = {form: FormId; primaryWidth: number; mobileWidth: number; zoom: ZoomRegion[]};
export type ExhibitRecord = {
  id: string; status: string; kind: string; task: string; briefRef: string; genre: string; title: string; summary: string;
  intent: {users: string; task: string; why: string; verify: string};
  taskFlow: {step: string; detail: string}[];
  decisions: {what: string; chosen: string; alternatives: string[]; why: string}[];
  observations: {viewport: string; text: string}[];
  /** 전시 규칙(형태·주 폭·1:1 확대 위치). 작품 품질 판정이 아니다. */
  presentation?: Presentation;
  customRegions: string[]; customNote: string; toolkitGapRefs: string[]; gates: {[g: string]: Gate};
};
export type Gap = {id: string; gapType: string; title: string; repro: string; owner: string; acceptance: string; status: string; resolution: string};
export type Alt = {id: string; of: string; note: string; picks: string[]; outputDigest: string; quality: string};
type Viewport = {scrollWidth: number; clientWidth: number; height: number; images: number; overflowX: boolean; consoleErrors: number};
export type Browser = {[w: string]: Viewport} & {axe?: {violations: {id: string; impact: string; nodes: number}[]; passes: number}; tabStops?: number};

const read = <T,>(...p: string[]): T => JSON.parse(fs.readFileSync(path.join(ROOT, ...p), 'utf8')) as T;
const exists = (...p: string[]) => fs.existsSync(path.join(ROOT, ...p));

export function candidateIds(): string[] {
  if (!fs.existsSync(ROOT)) return [];
  return fs.readdirSync(ROOT).filter(n => exists(n, 'record.json')).sort();
}
export function candidate(id: string) {
  if (!candidateIds().includes(id)) return null;
  const record = read<ExhibitRecord>(id, 'record.json');
  const provenance = read<{picks: Pick[]; outputDigest: string; contractVersion: string; catalogVersion: string; index: {catalogDigest: string; indexDigest: string}; quality: {grade: string; score: number}; validation: {ok: boolean; warnings: string[]}; fileDigests: {[f: string]: string}; plan: {planDigest: string}; harmony?: {direction: {id: string}}; composed?: {renderRevision: string | null; renderRevisionNote?: string; refs: {id: string; ref: Ref | null}[]}}>(id, 'provenance.json');
  const blueprint = read<{materials?: {renderRevision?: string; subtokenSet?: string; families?: {[k: string]: string}; purposes?: {id: string}[]}}>(id, 'blueprint.json');
  const input = read<{args: {query: string; purpose: string; composition: string; alt: number; structure: object}; core: {version: string}}>(id, 'input.json');
  const browser = read<{[id: string]: Browser}>('browser-report.json')[id];
  const digests = read<{core: {version: string; sourceCommit: string | null}}>('digests.json');
  const gaps = read<Gap[]>('toolkit-gaps.json').filter(g => record.toolkitGapRefs.includes(g.id));
  const alts = read<Alt[]>('alternatives.json').filter(a => a.of === record.task);
  return {record, provenance, blueprint, input, browser, core: digests.core, gaps, alts};
}
export const readBytes = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p));
export const hasFile = (...p: string[]) => exists(...p);
export const approvedCount = () => candidateIds().filter(id => ['approved', 'published'].includes(read<ExhibitRecord>(id, 'record.json').status)).length;
export function summaries() {
  return candidateIds().map(id => { const r = read<ExhibitRecord>(id, 'record.json'); return {id, title: r.title, genre: r.genre, status: r.status, summary: r.summary, task: r.task, presentation: r.presentation}; });
}
